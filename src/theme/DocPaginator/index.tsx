import React, {type ReactNode} from 'react';
import DocPaginator from '@theme-original/DocPaginator';
import type {Props} from '@theme/DocPaginator';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

// Radar day titles are generated in pt-BR ("Radar · 29 de dez") and the
// editions themselves stay in Portuguese. In the EN chrome, translate only
// the date label in pagination so it does not leak Portuguese.
const MONTHS: Record<string, string> = {
  jan: 'Jan', fev: 'Feb', mar: 'Mar', abr: 'Apr', mai: 'May', jun: 'Jun',
  jul: 'Jul', ago: 'Aug', set: 'Sep', out: 'Oct', nov: 'Nov', dez: 'Dec',
};

function translateTitle(title: string): string {
  return title.replace(
    /^(Radar · )(\d{1,2}) de (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)$/,
    (_m, prefix: string, day: string, month: string) =>
      `${prefix}${MONTHS[month]} ${day}`,
  );
}

export default function DocPaginatorWrapper(props: Props): ReactNode {
  const {i18n} = useDocusaurusContext();
  if (i18n.currentLocale !== 'en') {
    return <DocPaginator {...props} />;
  }
  const next = props.next
    ? {...props.next, title: translateTitle(props.next.title)}
    : props.next;
  const previous = props.previous
    ? {...props.previous, title: translateTitle(props.previous.title)}
    : props.previous;
  return <DocPaginator {...props} next={next} previous={previous} />;
}
