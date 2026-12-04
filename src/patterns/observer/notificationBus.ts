import { ContentEventSubject } from "./ContentEventSubject";
import { InAppNotificationObserver } from "./InAppNotificationObserver";

const globalForBus = globalThis as unknown as {
  contentEventSubject: ContentEventSubject | undefined;
};

function createNotificationBus(): ContentEventSubject {
  const subject = new ContentEventSubject();
  subject.subscribe(new InAppNotificationObserver());
  return subject;
}

export const contentEventSubject =
  globalForBus.contentEventSubject ?? createNotificationBus();

if (process.env.NODE_ENV !== "production") {
  globalForBus.contentEventSubject = contentEventSubject;
}
