import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Start seeding...");

  // パスワードをハッシュ化
  const hashedPassword = await bcrypt.hash("password123", 10);

  // ============================================
  // 営業マスタのシードデータ
  // ============================================

  // 上長（鈴木部長）を先に作成
  const suzuki = await prisma.salesPerson.upsert({
    where: { email: "suzuki@example.com" },
    update: {},
    create: {
      name: "鈴木部長",
      email: "suzuki@example.com",
      password: hashedPassword,
      managerId: null, // 上長なし（最上位）
    },
  });
  console.log(`Created sales person: ${suzuki.name}`);

  // 一般営業（山田太郎）
  const yamada = await prisma.salesPerson.upsert({
    where: { email: "yamada@example.com" },
    update: {},
    create: {
      name: "山田太郎",
      email: "yamada@example.com",
      password: hashedPassword,
      managerId: suzuki.id, // 鈴木部長が上長
    },
  });
  console.log(`Created sales person: ${yamada.name}`);

  // 一般営業（佐藤花子）
  const sato = await prisma.salesPerson.upsert({
    where: { email: "sato@example.com" },
    update: {},
    create: {
      name: "佐藤花子",
      email: "sato@example.com",
      password: hashedPassword,
      managerId: suzuki.id, // 鈴木部長が上長
    },
  });
  console.log(`Created sales person: ${sato.name}`);

  // ============================================
  // 顧客マスタのシードデータ
  // ============================================

  const customerABC = await prisma.customer.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "ABC株式会社",
      address: "東京都渋谷区〇〇1-2-3",
      phone: "03-1234-5678",
    },
  });
  console.log(`Created customer: ${customerABC.name}`);

  const customerXYZ = await prisma.customer.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: "XYZ商事",
      address: "大阪府大阪市〇〇1-2-3",
      phone: "06-9876-5432",
    },
  });
  console.log(`Created customer: ${customerXYZ.name}`);

  const customerDEF = await prisma.customer.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: "DEF工業",
      address: "愛知県名古屋市〇〇1-2-3",
      phone: "052-111-2222",
    },
  });
  console.log(`Created customer: ${customerDEF.name}`);

  // ============================================
  // サンプル日報データ
  // ============================================

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // 山田太郎の日報（本日）
  const report1 = await prisma.dailyReport.upsert({
    where: {
      salesPersonId_reportDate: {
        salesPersonId: yamada.id,
        reportDate: today,
      },
    },
    update: {},
    create: {
      salesPersonId: yamada.id,
      reportDate: today,
      visitRecords: {
        create: [
          {
            customerId: customerABC.id,
            visitTime: "10:00",
            content: "新製品の提案を実施。担当者より好感触。",
          },
          {
            customerId: customerXYZ.id,
            visitTime: "14:00",
            content: "定期訪問。来月の発注について打ち合わせ。",
          },
        ],
      },
      problems: {
        create: [
          {
            content: "ABC株式会社の予算確保が難航している",
          },
        ],
      },
      plans: {
        create: [
          {
            content: "ABC株式会社へ提案資料送付",
            isCompleted: true,
          },
          {
            content: "見積書作成",
            isCompleted: false,
          },
        ],
      },
    },
  });
  console.log(`Created daily report for ${yamada.name} on ${today.toISOString().split("T")[0]}`);

  // 山田太郎の日報（昨日）
  const report2 = await prisma.dailyReport.upsert({
    where: {
      salesPersonId_reportDate: {
        salesPersonId: yamada.id,
        reportDate: yesterday,
      },
    },
    update: {},
    create: {
      salesPersonId: yamada.id,
      reportDate: yesterday,
      visitRecords: {
        create: [
          {
            customerId: customerDEF.id,
            visitTime: "11:00",
            content: "初回訪問。会社概要の説明。",
          },
        ],
      },
      problems: {
        create: [
          {
            content: "競合他社の動向が気になる",
          },
        ],
      },
      plans: {
        create: [
          {
            content: "DEF工業へのフォローアップ",
            isCompleted: true,
          },
        ],
      },
    },
  });
  console.log(
    `Created daily report for ${yamada.name} on ${yesterday.toISOString().split("T")[0]}`
  );

  // 上長（鈴木部長）からのコメントを追加
  const problem = await prisma.problem.findFirst({
    where: {
      dailyReportId: report1.id,
      content: "ABC株式会社の予算確保が難航している",
    },
  });

  if (problem) {
    await prisma.comment.create({
      data: {
        salesPersonId: suzuki.id,
        problemId: problem.id,
        content: "来週の会議で予算について相談しましょう",
      },
    });
    console.log("Created comment from manager");
  }

  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
