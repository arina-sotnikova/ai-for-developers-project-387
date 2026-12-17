import { expect, test } from "@playwright/test";

const backendUrl = "http://127.0.0.1:3100";
const fixedNow = new Date("2026-12-15T06:00:00.000Z");

test("guest completes a booking from the home page to confirmation", async ({ page, request }) => {
  const meetingTypeResponse = await request.post(`${backendUrl}/api/meeting-types`, {
    data: {
      name: "Знакомство с командой",
      description: "Короткий вводный звонок",
      durationMinutes: 30,
    },
  });
  expect(meetingTypeResponse.status()).toBe(201);

  await page.clock.install({ time: fixedNow });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Быстрая запись на звонок" })).toBeVisible();
  await page.getByRole("link", { name: "Записаться" }).click();

  await expect(page.getByRole("heading", { name: "Выберите тип встречи" })).toBeVisible();
  await page.getByRole("button", { name: /Знакомство с командой/ }).click();
  await page.getByRole("button", { name: "15 декабря", exact: true }).click();
  await page.getByRole("button", { name: "09:15", exact: true }).click();
  await page.getByRole("button", { name: "Продолжить" }).click();

  await expect(page.getByRole("heading", { name: "Ваши данные" })).toBeVisible();
  await page.getByRole("textbox", { name: "Ваше имя" }).fill("Алексей Гость");
  await page.getByRole("textbox", { name: "Email" }).fill("guest@example.com");
  await page.getByRole("textbox", { name: /Тема разговора/ }).fill("Обсудить план на квартал");
  await page.getByRole("button", { name: "Записаться" }).click();

  await expect(
    page.getByRole("heading", { name: "Бронь подтверждена. До встречи!" }),
  ).toBeVisible();
  const confirmation = page.locator("dl");
  await expect(confirmation.getByText("Обсудить план на квартал", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Забронировать ещё" })).toHaveAttribute(
    "href",
    "/booking",
  );
  await expect(confirmation.getByText("Знакомство с командой", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("15 декабря", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("09:15", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("Алексей Гость", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("guest@example.com", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Забронировать ещё" }).click();
  await expect(page.getByRole("heading", { name: "Выберите тип встречи" })).toBeVisible();
  await page.getByRole("button", { name: "15 декабря", exact: true }).click();
  await page.getByRole("button", { name: "09:45", exact: true }).click();
  await page.getByRole("button", { name: "Продолжить" }).click();

  await expect(page.getByRole("heading", { name: "Ваши данные" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: /Тема разговора/ })).toHaveValue("");
  const bookingRequestPromise = page.waitForRequest(
    (request) => request.method() === "POST" && request.url().endsWith("/api/bookings"),
  );
  await page.getByRole("button", { name: "Записаться" }).click();
  const bookingRequest = await bookingRequestPromise;
  const bookingRequestBody = bookingRequest.postDataJSON() as Record<string, unknown>;
  expect(bookingRequestBody).not.toHaveProperty("topic");

  await expect(
    page.getByRole("heading", { name: "Бронь подтверждена. До встречи!" }),
  ).toBeVisible();
  const confirmationWithoutTopic = page.locator("dl");
  await expect(
    confirmationWithoutTopic.getByText("Обсудить план на квартал", { exact: true }),
  ).toHaveCount(0);
  await expect(
    confirmationWithoutTopic.getByText("Тема разговора", { exact: true }),
  ).toHaveCount(0);
  await expect(confirmationWithoutTopic.getByText("15 декабря", { exact: true })).toBeVisible();
  await expect(confirmationWithoutTopic.getByText("09:45", { exact: true })).toBeVisible();
  await expect(confirmationWithoutTopic.getByText("Алексей Гость", { exact: true })).toBeVisible();
  await expect(
    confirmationWithoutTopic.getByText("guest@example.com", { exact: true }),
  ).toBeVisible();
});
