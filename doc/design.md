# 営業日報システム 設計書

## 1. システム概要

営業担当者が日々の活動を報告・管理するためのシステム。

## 2. 機能要件

### 2.1 日報管理
- 営業は1日1件の日報を作成できる
- 日報には訪問記録、課題(Problem)、予定(Plan)を記載できる

### 2.2 訪問記録
- 1日の日報に対して複数の訪問記録を登録できる
- 訪問先（顧客）と訪問内容を記録する

### 2.3 Problem（課題・相談）
- 現在の課題や相談事項を記載できる
- 上長がコメントを付けることができる

### 2.4 Plan（今日やること）
- 今日の予定・やることを記載できる
- 完了フラグで進捗管理ができる
- 上長がコメントを付けることができる

### 2.5 マスタ管理
- 顧客マスタ
- 営業マスタ（上長との階層関係を含む）

## 3. ER図

```mermaid
erDiagram
    SalesPerson ||--o{ DailyReport : "作成する"
    SalesPerson ||--o{ SalesPerson : "上長"
    SalesPerson ||--o{ Comment : "記入する"

    Customer ||--o{ VisitRecord : "訪問される"

    DailyReport ||--o{ VisitRecord : "含む"
    DailyReport ||--o{ Problem : "含む"
    DailyReport ||--o{ Plan : "含む"

    Problem ||--o{ Comment : "対象"
    Plan ||--o{ Comment : "対象"

    SalesPerson {
        int id PK
        string name "氏名"
        int manager_id FK "上長ID"
        string email
        datetime created_at
        datetime updated_at
    }

    Customer {
        int id PK
        string name "顧客名"
        string address "住所"
        string phone "電話番号"
        datetime created_at
        datetime updated_at
    }

    DailyReport {
        int id PK
        int sales_person_id FK "営業ID"
        date report_date "日報日付"
        datetime created_at
        datetime updated_at
    }

    VisitRecord {
        int id PK
        int daily_report_id FK "日報ID"
        int customer_id FK "顧客ID"
        text content "訪問内容"
        time visit_time "訪問時刻"
        datetime created_at
        datetime updated_at
    }

    Problem {
        int id PK
        int daily_report_id FK "日報ID"
        text content "課題・相談内容"
        datetime created_at
        datetime updated_at
    }

    Plan {
        int id PK
        int daily_report_id FK "日報ID"
        text content "予定内容"
        boolean is_completed "完了フラグ"
        datetime created_at
        datetime updated_at
    }

    Comment {
        int id PK
        int sales_person_id FK "コメント者ID（上長）"
        int problem_id FK "Problem ID（null可）"
        int plan_id FK "Plan ID（null可）"
        text content "コメント内容"
        datetime created_at
        datetime updated_at
    }
```

## 4. テーブル定義

### 4.1 SalesPerson（営業マスタ）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| name | VARCHAR(100) | ○ | 氏名 |
| manager_id | INT | - | 上長ID（自己参照） |
| email | VARCHAR(255) | ○ | メールアドレス |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.2 Customer（顧客マスタ）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| name | VARCHAR(200) | ○ | 顧客名 |
| address | VARCHAR(500) | - | 住所 |
| phone | VARCHAR(20) | - | 電話番号 |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.3 DailyReport（日報）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| sales_person_id | INT | ○ | 営業ID（FK） |
| report_date | DATE | ○ | 日報日付 |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.4 VisitRecord（訪問記録）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| daily_report_id | INT | ○ | 日報ID（FK） |
| customer_id | INT | ○ | 顧客ID（FK） |
| content | TEXT | ○ | 訪問内容 |
| visit_time | TIME | - | 訪問時刻 |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.5 Problem（課題・相談）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| daily_report_id | INT | ○ | 日報ID（FK） |
| content | TEXT | ○ | 課題・相談内容 |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.6 Plan（予定）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| daily_report_id | INT | ○ | 日報ID（FK） |
| content | TEXT | ○ | 予定内容 |
| is_completed | BOOLEAN | ○ | 完了フラグ（デフォルト: false） |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

### 4.7 Comment（コメント）
| カラム名 | 型 | 必須 | 説明 |
|---------|-----|------|------|
| id | INT | ○ | 主キー |
| sales_person_id | INT | ○ | コメント者ID（FK） |
| problem_id | INT | - | Problem ID（FK）※1 |
| plan_id | INT | - | Plan ID（FK）※1 |
| content | TEXT | ○ | コメント内容 |
| created_at | DATETIME | ○ | 作成日時 |
| updated_at | DATETIME | ○ | 更新日時 |

※1: problem_id または plan_id のいずれか一方が必須
