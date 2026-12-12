import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="min-h-svh grid place-items-center text-center px-6">
      <div className="max-w-md">
        <Brand />
        <h1 className="mt-12 mb-4 text-4xl">Страница недоступна</h1>
        <p className="form-copy">
          Проверьте адрес. Если вы открываете галерею, возможно, фотограф закрыл к ней доступ.
        </p>
        <div className="mt-8">
          <Link href="/" className="btn orange-btn">
            На главную <ArrowRight size={19} />
          </Link>
        </div>
      </div>
    </main>
  );
}
