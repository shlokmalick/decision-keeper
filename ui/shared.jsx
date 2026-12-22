import React from 'react';
import { router } from '@forge/bridge';

/** Only http(s) links are opened; anything else is shown as plain text. */
export const SourceLink = ({ href, children }) => {
  if (!/^https?:\/\//i.test(href || '')) return <span>{children}</span>;
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        router.open(href);
      }}
    >
      {children}
    </a>
  );
};

export const Status = ({ value }) => <span className={`status ${value}`}>{value}</span>;

export const ErrorNotice = ({ title, message }) => (
  <div className="notice error" role="alert">
    <h2>{title}</h2>
    <p>{message}</p>
  </div>
);
