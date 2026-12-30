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
  // Titles reach pagination in several shapes: "Radar · 29 de dez",
  // bare "29 de dez" (sidebar label) and full month names.
  return title
    .replace(
      /(\d{1,2}) de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\b/gi,
      (_m, day: string, month: string) =>
        `${MONTHS[month.toLowerCase().slice(0, 3)]} ${day}`,
    )
    .replace(/^Radar diário$/, 'Daily Radar');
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
