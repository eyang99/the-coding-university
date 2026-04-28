import type { Problem } from './schema';
import p001 from './defs/001-active-users';
import p002 from './defs/002-high-earners';
import p003 from './defs/003-platinum-spenders';
import p004 from './defs/004-canadian-branches';
import p005 from './defs/005-revenue-per-product';
import p006 from './defs/006-listing-ratings';
import p007 from './defs/007-orders-per-customer';
import p008 from './defs/008-large-departments';
import p009 from './defs/009-employees-with-managers';
import p010 from './defs/010-customers-and-orders';
import p011 from './defs/011-top-spenders-per-category';
import p012 from './defs/012-running-monthly-revenue';
import p013 from './defs/013-mom-growth';
import p014 from './defs/014-ltv-tier';
import p015 from './defs/015-reactivated-users';
import p016 from './defs/016-days-between-orders';
import p017 from './defs/017-top-products-per-category';
import p018 from './defs/018-above-dept-avg';
import p019 from './defs/019-day7-retention';
import p020 from './defs/020-active-subscribers';
import p021 from './defs/021-repeat-riders';
import p022 from './defs/022-funnel-conversion';
import p023 from './defs/023-decline-reasons';
import p024 from './defs/024-branch-loan-exposure';
import p025 from './defs/025-median-by-category';
import p026 from './defs/026-sessionization';
import p027 from './defs/027-org-hierarchy';
import p028 from './defs/028-customer-churn';
import p029 from './defs/029-yoy-quarterly-growth';
import p030 from './defs/030-payment-set-difference';
import p031 from './defs/031-deactivate-stale-accounts';

export const problems: Problem[] = [
  p001, p002, p003, p004, p005, p006, p007, p008, p009, p010,
  p011, p012, p013, p014, p015, p016, p017, p018, p019, p020,
  p021, p022, p023, p024, p025, p026, p027, p028, p029, p030,
  p031,
];

export const problemById = new Map(problems.map((p) => [p.id, p]));

export function findProblem(id: string): Problem | undefined {
  return problemById.get(id);
}
