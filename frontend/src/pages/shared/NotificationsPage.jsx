import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  ThumbsUp,
  Wrench,
} from 'lucide-react';
import { getHomePathForRole, useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';

function iconForType(type) {
  switch (type) {
    case 'resolved':
      return { Icon: CheckCircle2, classes: 'bg-mint-positive text-on-mint-positive' };
    case 'support':
      return { Icon: ThumbsUp, classes: 'bg-surface-container text-primary' };
    case 'rework':
      return { Icon: AlertTriangle, classes: 'bg-coral-urgent text-on-coral-urgent' };
    case 'progress':
    case 'assigned':
      return { Icon: Wrench, classes: 'bg-secondary-container text-on-secondary-container' };
    default:
      return { Icon: Bell, classes: 'bg-surface-container text-primary' };
  }
}

function NotificationsPage() {
  const { currentUser, notifications, markAllNotificationsRead, markNotificationRead } =
    useGreenCampus();
  const backPath = currentUser ? getHomePathForRole(currentUser.role) : '/';

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <div className="max-w-4xl mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Notifications Center
            </h1>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low w-fit"
          >
            Mark all as read
          </button>
        </header>

        {notifications.length === 0 ? (
          <EmptyState
            title="You are all caught up"
            description="No new campus sustainability updates right now."
          />
        ) : (
          <section className="flex flex-col gap-gutter-sm">
            {notifications.map((item) => {
              const { Icon, classes } = iconForType(item.type);
              return (
                <article
                  key={item.id}
                  onClick={() => markNotificationRead(item.id)}
                  className={`bg-surface-container-lowest rounded-lg p-gutter-md flex items-start gap-gutter-md cursor-pointer transition-colors duration-120 ${
                    item.unread
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${classes}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-label-lg text-on-surface truncate">
                        {item.title}
                      </h2>
                      <span className="text-body-sm text-on-surface-variant shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-body-md text-on-surface-variant">
                      {item.message}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}

export default NotificationsPage;
