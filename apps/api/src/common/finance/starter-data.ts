import { CategoryType } from '@pooliva/db';

const expenses = {
  groceries: 'خرید روزانه',
  dining: 'رستوران و کافه',
  transportation: 'حمل‌ونقل',
  housing: 'مسکن و اجاره',
  bills: 'قبض و اینترنت',
  health: 'سلامت و درمان',
  education: 'آموزش',
  clothing: 'پوشاک',
  recreation: 'تفریح و سفر',
  gifts: 'هدیه و کمک',
  other: 'سایر هزینه‌ها',
};

const income = {
  salary: 'حقوق',
  freelance: 'کار آزاد',
  bonus: 'پاداش',
  sales: 'فروش',
  investment: 'سود سرمایه‌گذاری',
  gift: 'هدیه دریافتی',
  other: 'سایر درآمدها',
};

function withType(names: Record<string, string>, type: CategoryType) {
  return Object.entries(names).map(([key, name]) => ({ key, name, type }));
}

const categories = [
  ...withType(expenses, CategoryType.EXPENSE),
  ...withType(income, CategoryType.INCOME),
];

export function starterCategories(userId?: string) {
  return categories.map(({ key, name, type }, sortOrder) => ({
    // Stable IDs let existing users add these presets more than once without duplicates.
    ...(userId ? { id: `${userId}-starter-${type.toLowerCase()}-${key}` } : {}),
    name,
    type,
    sortOrder: sortOrder + 1,
  }));
}
