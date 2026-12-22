import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// שולח מייל לכל המשתמשים שביקשו לקבל עדכון כשנוספת תכנית חדשה לקטלוג.
export const notifyNewTitle = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ titleId: z.string() }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403, code: "FORBIDDEN" });
    }

    const service = context.getBase44().asServiceRole;
    const title = await service.entities.Title.get(data.titleId);
    const users = await service.entities.User.list();
    const recipients = users.filter((user) => user.email && user.notify_new_titles !== false);

    const kind = title.type === "series" ? "סדרה חדשה" : "סרט חדש";
    const subject = `${kind} ב-CHIP TV: ${title.title}`;
    const body = [
      `<div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;color:#111">`,
      `<h2 style="margin:0 0 8px">נוסף עכשיו ל-CHIP TV</h2>`,
      `<p style="margin:0 0 4px;font-size:18px;font-weight:bold">${title.title}</p>`,
      title.year ? `<p style="margin:0 0 12px;color:#555">${title.year}</p>` : "",
      title.description ? `<p style="margin:0 0 16px;line-height:1.6">${title.description}</p>` : "",
      `<p style="margin:24px 0 0;font-size:12px;color:#777">לא רוצים לקבל עדכונים? אפשר לכבות אותם בהגדרות החשבון באתר.</p>`,
      `</div>`,
    ].join("");

    let sent = 0;
    for (const user of recipients.slice(0, 200)) {
      try {
        await service.integrations.Core.SendEmail({ to: user.email, subject, body });
        sent += 1;
      } catch {
        // משתמש אחד שנכשל לא עוצר את שאר השליחות.
      }
    }

    return { sent, total: recipients.length };
  });