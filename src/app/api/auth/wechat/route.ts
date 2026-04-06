import { NextResponse } from "next/server";

export async function GET() {
  const appId = process.env.WECHAT_APP_ID;
  const redirectUri = encodeURIComponent(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/wechat/callback`
  );
  const state = Math.random().toString(36).substring(2, 15);

  const url =
    `https://open.weixin.qq.com/connect/qrconnect` +
    `?appid=${appId}` +
    `&redirect_uri=${redirectUri}` +
    `&response_type=code` +
    `&scope=snsapi_login` +
    `&state=${state}` +
    `#wechat_redirect`;

  return NextResponse.json({ success: true, data: { url } });
}
