import { useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { api, post, statusName } from "./api";
import type { Booking, User } from "./api";
import {
  ErrorNotice,
  Field,
  Modal,
  Submit,
  Success,
  useResource,
  useSubmission,
} from "./ui";

export function Rules({ close }: { close: () => void }) {
  return (
    <Modal title="Правила и твои данные" close={close}>
      <div className="rules-copy">
        <h3>Обмен между взрослыми</h3>
        <p>
          Участвовать можно с 18 лет. Помощь проходит онлайн или в общественном
          месте. Заранее согласуй конкретный результат и время. Медицинские,
          опасные и незаконные услуги запрещены.
        </p>
        <h3>Как работают часы</h3>
        <p>
          Forward Hours — внутренняя единица обмена, без покупки и вывода в
          деньги. Новый аккаунт начинает с нуля. Стоимость зависит от времени,
          навыка и нагрузки. Коэффициенты пилотные: это правило сообщества, а не
          научная оценка труда.
        </p>
        <h3>Договорённости и споры</h3>
        <p>
          При бронировании FH резервируются. Начало и выполнение подтверждают
          обе стороны. Отмена до начала возвращает резерв; при споре решение
          принимает независимый модератор. Неявку можно сообщить через 15 минут
          после встречи. Решение можно обжаловать в течение 7 дней.
        </p>
        <h3>Проверка навыков</h3>
        <p>
          Модератор рассматривает описание и пример работы. Это не удостоверение
          личности и не гарантия компетентности. Не передавай пароли, документы
          и доступ к финансовым аккаунтам. Для встречи выбирай общественное
          место.
        </p>
        <h3>Какие данные сохраняются</h3>
        <p>
          Сохраняем профиль, предложения, заказы, сообщения, отзывы и операции
          FH. Участники видят публичную часть профиля и предложения; переписку —
          стороны заказа и модераторы при разборе. Электронная почта не
          публикуется. Вход использует cookie сессии, выбранная тема хранится в
          браузере.
        </p>
        <h3>Когда подключается ИИ</h3>
        <p>
          При запросе плана или оценки описание задачи, навыки и необходимый
          контекст сообщества передаются Anthropic. Не добавляй чувствительные
          данные. ИИ предлагает варианты; публикация, бронирование и переводы
          всегда требуют действия человека.
        </p>
      </div>
    </Modal>
  );
}

export function BlockParticipant({ id, name }: { id: string; name: string }) {
  const form = useSubmission();
  return (
    <details className="problem-details">
      <summary>Ограничить контакт с участником</summary>
      <p className="field-hint">
        Новые обмены с {name} будут недоступны. Текущий заказ нужно завершить
        или передать модератору.
      </p>
      <ErrorNotice message={form.error} />
      {form.success ? (
        <Success>{form.success}</Success>
      ) : (
        <button
          className="button outline"
          disabled={form.busy}
          onClick={() =>
            form.run(async () => {
              await post("/blocks", { blocked_id: id });
              form.setSuccess(
                "Участник заблокирован. Снять блокировку можно в профиле.",
              );
            })
          }
        >
          Заблокировать участника
        </button>
      )}
    </details>
  );
}

export function ProfileControls() {
  const [rules, setRules] = useState(false);
  const blocks = useResource<{ id: string; name: string }[]>("/blocks", []),
    form = useSubmission();
  return (
    <section className="profile-controls">
      <h3>
        <ShieldCheck size={19} />
        Управление аккаунтом
      </h3>
      {blocks.data.length > 0 && (
        <div className="blocked-list">
          {blocks.data.map((person) => (
            <div key={person.id}>
              <span>{person.name}</span>
              <button
                className="text-button"
                disabled={form.busy}
                onClick={() =>
                  form.run(async () => {
                    await api(`/blocks/${person.id}`, { method: "DELETE" });
                    await blocks.reload();
                  })
                }
              >
                Разблокировать
              </button>
            </div>
          ))}
        </div>
      )}
      <ErrorNotice message={form.error || blocks.error} />
      <button className="text-button" onClick={() => setRules(true)}>
        Правила и данные
      </button>
      <button
        className="text-button"
        disabled={form.busy}
        onClick={() =>
          form.run(async () => {
            await post("/auth/logout");
            location.reload();
          })
        }
      >
        <LogOut size={16} />
        Выйти из аккаунта
      </button>
      {rules && <Rules close={() => setRules(false)} />}
    </section>
  );
}

export function BookingAppeal({
  booking,
  reload,
}: {
  booking: Booking;
  reload: () => Promise<void>;
}) {
  const form = useSubmission();
  return (
    <section className="appeal-section">
      {booking.appeals?.map((appeal) => (
        <div className="notice" key={appeal.id}>
          <div>
            <strong>
              Апелляция: {statusName[appeal.status] || appeal.status}
            </strong>
            <p>{appeal.reason}</p>
            {appeal.resolution_reason && <p>{appeal.resolution_reason}</p>}
          </div>
        </div>
      ))}
      {["resolved", "completed"].includes(booking.status) &&
        !booking.appeals?.length && (
          <details className="problem-details">
            <summary>Не согласен с результатом обмена</summary>
            <p className="field-hint">
              Апелляция доступна в течение 7 дней после расчёта по обмену. Её
              рассматривает другой модератор.
            </p>
            <form
              onSubmit={form.submit(async (data) => {
                await post(`/bookings/${booking.id}/appeal`, {
                  text: data.get("text"),
                });
                await reload();
                form.setSuccess("Апелляция передана на рассмотрение.");
              })}
            >
              <Field label="Что нужно пересмотреть">
                <textarea
                  name="text"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={3}
                />
              </Field>
              <ErrorNotice message={form.error} />
              {form.success ? (
                <Success>{form.success}</Success>
              ) : (
                <Submit busy={form.busy}>Подать апелляцию</Submit>
              )}
            </form>
          </details>
        )}
    </section>
  );
}

export function PrivateEvidence({
  booking,
  reload,
}: {
  booking: Booking;
  reload: () => Promise<void>;
}) {
  const form = useSubmission();
  if (!["disputed", "review"].includes(booking.status)) return null;
  return (
    <details className="problem-details">
      <summary>Передать доказательство модератору</summary>
      <p className="field-hint">
        Сообщение увидят только ты и независимый модератор. Добавь факты и
        ссылки на материалы.
      </p>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/bookings/${booking.id}/evidence`, {
            text: data.get("text"),
          });
          await reload();
          form.setSuccess("Доказательство сохранено для модератора.");
        })}
      >
        <Field label="Доказательство">
          <textarea
            name="text"
            minLength={10}
            maxLength={3000}
            required
            rows={4}
          />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>Передать модератору</Submit>
        )}
      </form>
    </details>
  );
}

export function TaskModerationActions({
  task,
  saved,
}: {
  task: any;
  saved: () => Promise<void>;
}) {
  const form = useSubmission();
  if (!["open", "submitted"].includes(task.status)) return null;
  const returning = task.status === "submitted";
  return (
    <details className="problem-details">
      <summary>
        {returning
          ? "Вернуть результат на доработку"
          : "Снять задание и освободить резерв"}
      </summary>
      <form
        onSubmit={form.submit(async (data) => {
          await post(
            `/moderation/tasks/${task.id}/${returning ? "return" : "cancel"}`,
            { text: data.get("text") },
          );
          await saved();
          form.setSuccess(
            returning
              ? "Задание возвращено исполнителю."
              : "Задание снято. Резерв освобождён.",
          );
        })}
      >
        <Field label={returning ? "Что нужно исправить" : "Причина отмены"}>
          <textarea
            name="text"
            minLength={10}
            maxLength={2000}
            required
            rows={3}
          />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>
            {returning ? "Вернуть на доработку" : "Снять задание"}
          </Submit>
        )}
      </form>
    </details>
  );
}

export function RestrictParticipant({ booking }: { booking: Booking }) {
  const form = useSubmission();
  return (
    <details className="problem-details">
      <summary>Ограничения аккаунта</summary>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/moderation/users/${data.get("subject")}/restrict`, {
            suspended: data.get("action") === "restrict",
            reason: data.get("reason"),
          });
          form.setSuccess("Ограничения аккаунта обновлены.");
        })}
      >
        <Field label="Участник">
          <select name="subject">
            <option value={booking.customer_id}>
              {booking.customer_name} · заказчик
            </option>
            <option value={booking.provider_id}>
              {booking.provider_name} · исполнитель
            </option>
          </select>
        </Field>
        <Field label="Действие">
          <select name="action">
            <option value="restrict">Приостановить новые обмены</option>
            <option value="restore">Восстановить доступ</option>
          </select>
        </Field>
        <Field label="Основание">
          <textarea name="reason" required minLength={10} maxLength={2000} />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>Применить решение</Submit>
        )}
      </form>
    </details>
  );
}
