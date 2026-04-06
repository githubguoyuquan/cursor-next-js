import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { signToken } from "@/lib/auth";

interface WechatTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  openid: string;
  scope: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

interface WechatUserInfo {
  openid: string;
  nickname: string;
  sex: number;
  province: string;
  city: string;
  country: string;
  headimgurl: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

async function getWechatAccessToken(
  code: string
): Promise<WechatTokenResponse> {
  const url =
    `https://api.weixin.qq.com/sns/oauth2/access_token` +
    `?appid=${process.env.WECHAT_APP_ID}` +
    `&secret=${process.env.WECHAT_APP_SECRET}` +
    `&code=${code}` +
    `&grant_type=authorization_code`;
  const res = await fetch(url);
  return res.json();
}

async function getWechatUserInfo(
  accessToken: string,
  openid: string
): Promise<WechatUserInfo> {
  const url =
    `https://api.weixin.qq.com/sns/userinfo` +
    `?access_token=${accessToken}` +
    `&openid=${openid}` +
    `&lang=zh_CN`;
  const res = await fetch(url);
  return res.json();
}

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code");
    if (!code) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/login?error=missing_code`
      );
    }

    const tokenData = await getWechatAccessToken(code);
    if (tokenData.errcode) {
      console.error("WeChat token error:", tokenData);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/login?error=wechat_auth_failed`
      );
    }

    const userInfo = await getWechatUserInfo(
      tokenData.access_token,
      tokenData.openid
    );
    if (userInfo.errcode) {
      console.error("WeChat userinfo error:", userInfo);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/login?error=wechat_userinfo_failed`
      );
    }

    const wechatId = userInfo.unionid || userInfo.openid;
    let user = await prisma.user.findUnique({ where: { wechatId } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: `wx_${wechatId}@wechat.placeholder`,
          name: userInfo.nickname,
          avatar: userInfo.headimgurl,
          provider: "wechat",
          wechatId,
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: userInfo.nickname,
          avatar: userInfo.headimgurl,
        },
      });
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });

    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("WeChat callback error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/login?error=server_error`
    );
  }
}
