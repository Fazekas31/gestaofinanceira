# Gestão Financeira Corporativa

Internal corporate financial tracking platform where collaborators record, categorize, filter, and monitor their own **Transaction** entries and **DashboardSummary** metrics.

## Language

**User**:
An authenticated collaborator who owns isolated **Category** and **Transaction** records.
_Avoid_: Account, Client, Member

**Category**:
A user-owned classification label (with an optional description) assigned to each **Transaction**.
_Avoid_: Tag, Group, Bucket

**Transaction**:
A dated financial movement belonging to a **User** and linked to a **Category**, classified by **TransactionType** with a positive monetary amount and description.
_Avoid_: Entry, Movement, Payment, Record

**TransactionType**:
The direction of a **Transaction**: `INCOME` (entrada) or `EXPENSE` (saída).
_Avoid_: Kind, Direction, Flow

**Period**:
An optional inclusive date interval (`startDate` to `endDate`) used to filter **Transaction** listings and **DashboardSummary** metrics.
_Avoid_: Range, Window, Span

**DashboardSummary**:
Aggregated financial indicators for a **User** over a **Period**: current balance (total `INCOME` minus total `EXPENSE`), total `INCOME`, total `EXPENSE`, and the top 3 **Category** totals by `EXPENSE` volume.
_Avoid_: Report, Analytics, Overview
