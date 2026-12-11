export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

const registrationDateFormat = new Intl.DateTimeFormat("ru-RU");

export function formatRegistrationDate(date: string): string {
  return registrationDateFormat.format(new Date(date));
}
