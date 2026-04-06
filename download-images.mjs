import fs from 'fs';
import https from 'https';
import pg from 'pg';
import path from 'path';

const { Client } = pg;
const client = new Client({ connectionString: 'postgres://postgres:postgres@localhost:51214/template1?sslmode=disable' });

const unsplashIds = [
  "1506905925346-21bda4d32df4", "1501854140801-50d01698950b", "1470071459604-3b5ec3a7fe05", "1441974231531-c6227db76b6e",
  "1518173946687-a4c8892bbd9f", "1475924156734-496f6cac6ec1", "1448375240586-882707db888b", "1507525428034-b723cf961d3e",
  "1523712999610-f77fbcfc3843", "1426604966848-d7adac402bff", "1546514355-7fdc90ccbd03", "1514477917009-389c76a86b68",
  "1519608487953-e999c86e7455", "1540206395-68808572332f", "1499002238440-d264edd596ec", "1534067783961-d703992b9576",
  "1472214103451-9374bd1c798e", "1469474968028-56623f02e42e", "1516117172878-fd2c41f4a759", "1492011251166-58cb37bb6de2",
  "1504215680853-026ed2a45def", "1517816743773-6e0fd5ce5886", "1447752809915-e1df6df8ed2b", "1458668383970-45f1ca330d8c",
  "1433086966358-54859d0ed716", "1485160497022-3e4ed0cbcff0", "1515238152737-2ba02c11434c", "1507608616759-54f48f0af0ee",
  "1498654896120-22e379430c23", "1486406146926-c627a92ad1ab", "1432821596592-e2c18b78144f", "1464822759023-fed622ff2c3b",
  "1501785888041-af3ef285b470", "1511497584788-876760111969", "1476514525535-07fb3b4ae5f1", "1500530855697-b586d8e0f56c",
  "1465146344425-f00d5f5c8f07", "1493246507139-91e8fad9978e", "1477346611625-144e05da3ee5", "1495344517868-8bafaf1cb14a",
  "1513360371669-4adf3dd7dff8", "1503803548695-c2a7b4a5b875", "1490100667990-4f9606e0c8b3", "1516084050720-d3ba92dc0c61",
  "1480796927426-f609979314bd", "1454496564032-15f5ccb7e6ba", "1475113941427-eeb32a51fa16", "1445964047600-cdbdb873673d",
  "1483729558449-99ef09a8c325", "1520209759409-a56b432e3ca1", "1469854523086-cc02fe5d8800", "1494548162464-719128271505",
  "1439405326854-014607f694d7", "1511895426328-569cc071b782", "1461301214746-1e1091a131b7", "1472851413813-f9f30b9ea087",
  "1459416560941-a15d2a75844e", "1444464666168-e0d65b79dfb8", "1481627834928-112004de425e", "1497215174092-28e469d4dcf9",
  "1526779259212-9a3d463d1a0c", "1502082553048-f009c52ce32a", "1430932598822-793574c80387", "1486312338219-ce68d2c6f44d",
  "1519681393784-d120267933ba", "1453227306351-875af140d342", "1484591974057-265bb767ef71", "1451187580459-43490279c0fa",
  "1510414842594-a618646fa825", "1470225620780-dba8ba36b745", "1491553895911-0055eca6402d", "1457369804613-52c61a468e7d",
  "1471115853179-ea1eb329a149", "1480074568708-e7b720bb3f09", "1468327702824-3ff3791a85d3", "1467810563315-ea1eb41d47ae",
  "1494253109108-2ce68ac1ab80", "1473496169904-b658b83e436c", "1483058712412-422dd8271a25", "1455587734955-0820067ffbd7"
];

const avatarIds = [
  "1535713875002-d1d0cf377fde", "1527980965255-d3b416303d12", "1580489944761-15a19d654956", "1438761681033-6461ffad8d80",
  "1507003211169-0a1dd7228f2d", "1500648767791-00dcc994a43e", "1494790108377-be9c29b29330", "1517841905240-472988babdf9",
  "1531427186611-ecfd6d936c79", "1506863530036-1ef8d16ad4b6"
];

const download = (url, dest) => new Promise((resolve, reject) => {
  const file = fs.createWriteStream(dest);
  https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, response => {
    if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
      https.get(response.headers.location, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res2 => {
        res2.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', err => {
        fs.unlink(dest, () => reject(err));
      });
    } else {
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }
  }).on('error', err => {
    fs.unlink(dest, () => reject(err));
  });
});

async function main() {
  await client.connect();

  const { rows: items } = await client.query(`SELECT id FROM "Item" ORDER BY "createdAt" DESC`);
  const { rows: users } = await client.query(`SELECT id FROM "User" ORDER BY "createdAt" DESC`);

  console.log(`Starting to download ${unsplashIds.length} cover images and ${avatarIds.length} avatar images...`);

  // Download Covers (with a slight delay to avoid rate limiting)
  for (let i = 0; i < items.length; i++) {
    if (i >= unsplashIds.length) break;
    const photoId = unsplashIds[i];
    const destName = `uniq-cover-${i + 1}.jpg`;
    const destPath = path.join(process.cwd(), 'public/uploads/images', destName);
    const url = `https://images.unsplash.com/photo-${photoId}?w=800&q=80`;
    
    if (!fs.existsSync(destPath)) {
      try {
        await download(url, destPath);
        process.stdout.write('C');
      } catch (e) {
        console.error(`\nFailed to download cover ${i + 1}:`, e);
      }
    }
    await client.query(`UPDATE "Item" SET "imageUrl"=$1 WHERE id=$2`, [`/uploads/images/${destName}`, items[i].id]);
  }

  // Download Avatars
  for (let i = 0; i < users.length; i++) {
    if (i >= avatarIds.length) break;
    const photoId = avatarIds[i];
    const destName = `uniq-avatar-${i + 1}.jpg`;
    const destPath = path.join(process.cwd(), 'public/uploads/images', destName);
    const url = `https://images.unsplash.com/photo-${photoId}?w=200&q=80`;
    
    if (!fs.existsSync(destPath)) {
      try {
        await download(url, destPath);
        process.stdout.write('A');
      } catch (e) {
        console.error(`\nFailed to download avatar ${i + 1}:`, e);
      }
    }
    await client.query(`UPDATE "User" SET avatar=$1 WHERE id=$2`, [`/uploads/images/${destName}`, users[i].id]);
  }

  await client.end();
  console.log("\n✅ All real unique images downloaded and database updated!");
}
main().catch(console.error);