import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { PrismaService } from '../database/prisma.service.js';

const defaultPages = [
  {
    slug: 'about',
    title: 'درباره صنایع پلاستیک ترنج',
    summary: 'آشنایی با فعالیت‌های تولیدی، خدمات تزریق پلاستیک و تأمین مواد اولیه پلیمری در صنایع پلاستیک ترنج.',
    body: [
      'صنایع پلاستیک ترنج در زمینه تولید محصولات پلاستیکی کاتالوگ اختصاصی، ارائه خدمات تزریق پلاستیک کارمزدی و تأمین مواد اولیه پلیمری فعالیت می‌کند.',
      'مشتریان و همکاران صنعتی می‌توانند پیش از ثبت سفارش، مشخصات بخش‌های مختلف کاتالوگ، خدمات تزریق و مواد اولیه را بررسی کرده و از طریق سامانه استعلام آنلاین با کارشناسان فروش در ارتباط باشند.',
    ].join('\n\n'),
    displayOrder: 1,
    metaTitle: 'درباره ما | ترنج پلاستیک',
    metaDescription: 'معرفی صنایع پلاستیک ترنج، تولید محصولات پلاستیکی، خدمات تزریق پلاستیک و تأمین مواد اولیه پلیمری.',
  },
  {
    slug: 'contact',
    title: 'تماس با ترنج پلاستیک',
    summary: 'راه‌های ارتباط مستقیم با واحد فروش، پشتیبانی فنی وب‌سایت و واحد تأمین مواد اولیه پلیمری.',
    body: [
      'برای پیگیری استعلام‌های محصولات کاتالوگ، هماهنگی خدمات تزریق پلاستیک کارمزدی و دریافت راهنمایی درباره تأمین مواد اولیه پلیمری می‌توانید با کانال‌های رسمی زیر در تماس باشید.',
      'همچنین ثبت استعلام آنلاین از طریق پورتال مشتریان امکان پیگیری مرحله‌به‌مرحله درخواست‌ها را برای شما فراهم می‌کند.',
    ].join('\n\n'),
    displayOrder: 2,
    metaTitle: 'تماس با ما | ترنج پلاستیک',
    metaDescription: 'اطلاعات تماس، ساعات پاسخگویی و کانال‌های ارتباط مستقیم با واحد فروش و پشتیبانی ترنج پلاستیک.',
  },
  {
    slug: 'terms',
    title: 'شرایط و ضوابط استفاده',
    summary: 'قوانین و چارچوب استفاده از سامانه معرفی خدمات و ثبت استعلام آنلاین ترنج پلاستیک.',
    body: [
      'این وب‌سایت با هدف معرفی محصولات، خدمات تزریق پلاستیک، مواد اولیه پلیمری و ثبت درخواست استعلام طراحی شده است.',
      'ثبت استعلام در سامانه به منزله درخواست بررسی فنی و بازرگانی است و نهایی‌شدن هر پیش‌فاکتور یا سفارش پس از بررسی کارشناسان و تأیید رسمی انجام می‌شود.',
    ].join('\n\n'),
    displayOrder: 3,
    metaTitle: 'شرایط استفاده | ترنج پلاستیک',
    metaDescription: 'شرایط و ضوابط استفاده از وب‌سایت و سامانه استعلام آنلاین صنایع پلاستیک ترنج.',
  },
  {
    slug: 'privacy',
    title: 'حریم خصوصی',
    summary: 'نحوه نگهداری و استفاده از اطلاعات حساب کاربری و درخواست‌های استعلام در ترنج پلاستیک.',
    body: [
      'اطلاعات تماس، سوابق استعلام و فایل‌های فنی ارسال‌شده توسط مشتریان صرفاً برای بررسی درخواست، پاسخگویی کارشناسان و ارائه خدمات مرتبط نگهداری و استفاده می‌شود.',
      'دسترسی به درخواست‌ها و فایل‌های خصوصی هر کاربر تنها برای صاحب حساب و کارکنان مجاز سامانه امکان‌پذیر است.',
    ].join('\n\n'),
    displayOrder: 4,
    metaTitle: 'حریم خصوصی | ترنج پلاستیک',
    metaDescription: 'سیاست حفظ حریم خصوصی و نگهداری اطلاعات کاربران در سامانه ترنج پلاستیک.',
  },
] as const;

const app = await NestFactory.createApplicationContext(AppModule, {
  abortOnError: false,
  logger: ['error'],
});

try {
  const prisma = app.get(PrismaService);
  await prisma.managedPage.count();
  const now = new Date();
  let created = 0;

  for (const page of defaultPages) {
    const existing = await prisma.managedPage.findUnique({ where: { slug: page.slug }, select: { id: true } });
    if (existing) continue;
    await prisma.managedPage.create({
      data: {
        ...page,
        status: 'PUBLISHED',
        publishedAt: now,
      },
    });
    created += 1;
  }

  process.stdout.write(`Institutional pages ready (created: ${created}, total: ${defaultPages.length}).\n`);
} finally {
  await app.close();
}
