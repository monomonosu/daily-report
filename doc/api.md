# 営業日報システム API仕様書

## 1. 概要

### 1.1 基本情報
| 項目 | 内容 |
|------|------|
| ベースURL | `https://api.example.com/api/v1` |
| 形式 | REST API |
| データ形式 | JSON |
| 文字コード | UTF-8 |
| 認証方式 | Bearer Token (JWT) |

### 1.2 共通ヘッダー
```
Content-Type: application/json
Authorization: Bearer {token}
```

### 1.3 共通レスポンス形式

#### 成功時
```json
{
  "success": true,
  "data": { ... }
}
```

#### エラー時
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "エラーメッセージ"
  }
}
```

### 1.4 HTTPステータスコード
| コード | 説明 |
|--------|------|
| 200 | 成功 |
| 201 | 作成成功 |
| 400 | リクエスト不正 |
| 401 | 認証エラー |
| 403 | 権限エラー |
| 404 | リソース不存在 |
| 422 | バリデーションエラー |
| 500 | サーバーエラー |

---

## 2. API一覧

| カテゴリ | メソッド | エンドポイント | 概要 |
|----------|----------|----------------|------|
| **認証** |
| | POST | /auth/login | ログイン |
| | POST | /auth/logout | ログアウト |
| | GET | /auth/me | ログインユーザー情報取得 |
| **日報** |
| | GET | /daily-reports | 日報一覧取得 |
| | POST | /daily-reports | 日報作成 |
| | GET | /daily-reports/:id | 日報詳細取得 |
| | PUT | /daily-reports/:id | 日報更新 |
| | DELETE | /daily-reports/:id | 日報削除 |
| **訪問記録** |
| | POST | /daily-reports/:id/visits | 訪問記録追加 |
| | PUT | /visits/:id | 訪問記録更新 |
| | DELETE | /visits/:id | 訪問記録削除 |
| **Problem** |
| | POST | /daily-reports/:id/problems | Problem追加 |
| | PUT | /problems/:id | Problem更新 |
| | DELETE | /problems/:id | Problem削除 |
| **Plan** |
| | POST | /daily-reports/:id/plans | Plan追加 |
| | PUT | /plans/:id | Plan更新 |
| | DELETE | /plans/:id | Plan削除 |
| **コメント** |
| | POST | /problems/:id/comments | Problemにコメント追加 |
| | POST | /plans/:id/comments | Planにコメント追加 |
| | DELETE | /comments/:id | コメント削除 |
| **顧客マスタ** |
| | GET | /customers | 顧客一覧取得 |
| | POST | /customers | 顧客登録 |
| | GET | /customers/:id | 顧客詳細取得 |
| | PUT | /customers/:id | 顧客更新 |
| | DELETE | /customers/:id | 顧客削除 |
| **営業マスタ** |
| | GET | /sales-persons | 営業一覧取得 |
| | POST | /sales-persons | 営業登録 |
| | GET | /sales-persons/:id | 営業詳細取得 |
| | PUT | /sales-persons/:id | 営業更新 |
| | DELETE | /sales-persons/:id | 営業削除 |

---

## 3. 認証API

### 3.1 POST /auth/login
ログイン認証を行い、アクセストークンを発行する。

#### リクエスト
```json
{
  "email": "yamada@example.com",
  "password": "password123"
}
```

| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| email | string | ○ | メールアドレス |
| password | string | ○ | パスワード |

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_at": "2026-01-19T11:00:00Z",
    "user": {
      "id": 1,
      "name": "山田太郎",
      "email": "yamada@example.com",
      "is_manager": false
    }
  }
}
```

#### エラー（401 Unauthorized）
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "メールアドレスまたはパスワードが正しくありません"
  }
}
```

---

### 3.2 POST /auth/logout
ログアウトしてトークンを無効化する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "ログアウトしました"
  }
}
```

---

### 3.3 GET /auth/me
ログイン中のユーザー情報を取得する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "山田太郎",
    "email": "yamada@example.com",
    "manager_id": 3,
    "manager": {
      "id": 3,
      "name": "鈴木部長"
    },
    "is_manager": false,
    "subordinates": []
  }
}
```

---

## 4. 日報API

### 4.1 GET /daily-reports
日報一覧を取得する。

#### クエリパラメータ
| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| start_date | string | - | 開始日（YYYY-MM-DD） |
| end_date | string | - | 終了日（YYYY-MM-DD） |
| sales_person_id | integer | - | 営業担当者ID |
| page | integer | - | ページ番号（デフォルト: 1） |
| per_page | integer | - | 1ページあたりの件数（デフォルト: 20） |

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "report_date": "2026-01-18",
        "sales_person": {
          "id": 1,
          "name": "山田太郎"
        },
        "visit_count": 3,
        "has_unread_comments": true,
        "created_at": "2026-01-18T09:00:00Z",
        "updated_at": "2026-01-18T18:00:00Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_pages": 5,
      "total_count": 100
    }
  }
}
```

---

### 4.2 POST /daily-reports
新規日報を作成する。

#### リクエスト
```json
{
  "report_date": "2026-01-18",
  "visits": [
    {
      "customer_id": 1,
      "visit_time": "10:00",
      "content": "新製品の提案を実施。担当者より好感触。"
    },
    {
      "customer_id": 2,
      "visit_time": "14:00",
      "content": "定期訪問。来月の発注について打ち合わせ。"
    }
  ],
  "problems": [
    {
      "content": "ABC株式会社の予算確保が難航している"
    }
  ],
  "plans": [
    {
      "content": "ABC株式会社へ提案資料送付",
      "is_completed": false
    }
  ]
}
```

| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| report_date | string | ○ | 日報日付（YYYY-MM-DD） |
| visits | array | - | 訪問記録の配列 |
| visits[].customer_id | integer | ○ | 顧客ID |
| visits[].visit_time | string | - | 訪問時刻（HH:MM） |
| visits[].content | string | ○ | 訪問内容 |
| problems | array | - | Problemの配列 |
| problems[].content | string | ○ | 課題・相談内容 |
| plans | array | - | Planの配列 |
| plans[].content | string | ○ | 予定内容 |
| plans[].is_completed | boolean | - | 完了フラグ（デフォルト: false） |

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "report_date": "2026-01-18",
    "sales_person_id": 1,
    "created_at": "2026-01-18T09:00:00Z",
    "updated_at": "2026-01-18T09:00:00Z"
  }
}
```

#### エラー（422 Unprocessable Entity）
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力内容に誤りがあります",
    "details": {
      "report_date": ["この日付の日報は既に存在します"]
    }
  }
}
```

---

### 4.3 GET /daily-reports/:id
日報の詳細を取得する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "report_date": "2026-01-18",
    "sales_person": {
      "id": 1,
      "name": "山田太郎",
      "email": "yamada@example.com"
    },
    "visits": [
      {
        "id": 1,
        "customer": {
          "id": 1,
          "name": "ABC株式会社"
        },
        "visit_time": "10:00",
        "content": "新製品の提案を実施。担当者より好感触。",
        "created_at": "2026-01-18T09:00:00Z"
      }
    ],
    "problems": [
      {
        "id": 1,
        "content": "ABC株式会社の予算確保が難航している",
        "comments": [
          {
            "id": 1,
            "content": "来週の会議で予算について相談しましょう",
            "sales_person": {
              "id": 3,
              "name": "鈴木部長"
            },
            "created_at": "2026-01-18T18:00:00Z"
          }
        ],
        "created_at": "2026-01-18T09:00:00Z"
      }
    ],
    "plans": [
      {
        "id": 1,
        "content": "ABC株式会社へ提案資料送付",
        "is_completed": true,
        "comments": [],
        "created_at": "2026-01-18T09:00:00Z"
      }
    ],
    "created_at": "2026-01-18T09:00:00Z",
    "updated_at": "2026-01-18T18:00:00Z"
  }
}
```

---

### 4.4 PUT /daily-reports/:id
日報を更新する。

#### リクエスト
```json
{
  "report_date": "2026-01-18",
  "visits": [
    {
      "id": 1,
      "customer_id": 1,
      "visit_time": "10:00",
      "content": "新製品の提案を実施。担当者より好感触。次回は見積提示予定。"
    }
  ],
  "problems": [
    {
      "id": 1,
      "content": "ABC株式会社の予算確保が難航している（更新）"
    }
  ],
  "plans": [
    {
      "id": 1,
      "content": "ABC株式会社へ提案資料送付",
      "is_completed": true
    }
  ]
}
```

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "report_date": "2026-01-18",
    "updated_at": "2026-01-18T19:00:00Z"
  }
}
```

---

### 4.5 DELETE /daily-reports/:id
日報を削除する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "日報を削除しました"
  }
}
```

---

## 5. 訪問記録API

### 5.1 POST /daily-reports/:id/visits
日報に訪問記録を追加する。

#### リクエスト
```json
{
  "customer_id": 3,
  "visit_time": "16:00",
  "content": "新規顧客への初回訪問"
}
```

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 3,
    "daily_report_id": 1,
    "customer_id": 3,
    "visit_time": "16:00",
    "content": "新規顧客への初回訪問",
    "created_at": "2026-01-18T16:30:00Z"
  }
}
```

---

### 5.2 PUT /visits/:id
訪問記録を更新する。

#### リクエスト
```json
{
  "customer_id": 3,
  "visit_time": "16:30",
  "content": "新規顧客への初回訪問。好感触。"
}
```

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 3,
    "customer_id": 3,
    "visit_time": "16:30",
    "content": "新規顧客への初回訪問。好感触。",
    "updated_at": "2026-01-18T17:00:00Z"
  }
}
```

---

### 5.3 DELETE /visits/:id
訪問記録を削除する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "訪問記録を削除しました"
  }
}
```

---

## 6. Problem API

### 6.1 POST /daily-reports/:id/problems
Problemを追加する。

#### リクエスト
```json
{
  "content": "新しい課題の内容"
}
```

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 2,
    "daily_report_id": 1,
    "content": "新しい課題の内容",
    "created_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 6.2 PUT /problems/:id
Problemを更新する。

#### リクエスト
```json
{
  "content": "更新した課題の内容"
}
```

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 2,
    "content": "更新した課題の内容",
    "updated_at": "2026-01-18T11:00:00Z"
  }
}
```

---

### 6.3 DELETE /problems/:id
Problemを削除する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "Problemを削除しました"
  }
}
```

---

## 7. Plan API

### 7.1 POST /daily-reports/:id/plans
Planを追加する。

#### リクエスト
```json
{
  "content": "新しい予定の内容",
  "is_completed": false
}
```

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 2,
    "daily_report_id": 1,
    "content": "新しい予定の内容",
    "is_completed": false,
    "created_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 7.2 PUT /plans/:id
Planを更新する。

#### リクエスト
```json
{
  "content": "更新した予定の内容",
  "is_completed": true
}
```

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 2,
    "content": "更新した予定の内容",
    "is_completed": true,
    "updated_at": "2026-01-18T11:00:00Z"
  }
}
```

---

### 7.3 DELETE /plans/:id
Planを削除する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "Planを削除しました"
  }
}
```

---

## 8. コメントAPI

### 8.1 POST /problems/:id/comments
Problemにコメントを追加する。（上長のみ）

#### リクエスト
```json
{
  "content": "コメントの内容"
}
```

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "problem_id": 1,
    "content": "コメントの内容",
    "sales_person": {
      "id": 3,
      "name": "鈴木部長"
    },
    "created_at": "2026-01-18T18:00:00Z"
  }
}
```

#### エラー（403 Forbidden）
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "コメントする権限がありません"
  }
}
```

---

### 8.2 POST /plans/:id/comments
Planにコメントを追加する。（上長のみ）

#### リクエスト
```json
{
  "content": "コメントの内容"
}
```

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 2,
    "plan_id": 1,
    "content": "コメントの内容",
    "sales_person": {
      "id": 3,
      "name": "鈴木部長"
    },
    "created_at": "2026-01-18T18:00:00Z"
  }
}
```

---

### 8.3 DELETE /comments/:id
コメントを削除する。（コメント投稿者のみ）

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "コメントを削除しました"
  }
}
```

---

## 9. 顧客マスタAPI

### 9.1 GET /customers
顧客一覧を取得する。

#### クエリパラメータ
| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| keyword | string | - | 検索キーワード（顧客名で部分一致） |
| page | integer | - | ページ番号 |
| per_page | integer | - | 1ページあたりの件数 |

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "ABC株式会社",
        "address": "東京都渋谷区〇〇1-2-3",
        "phone": "03-1234-5678",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_pages": 3,
      "total_count": 50
    }
  }
}
```

---

### 9.2 POST /customers
顧客を登録する。

#### リクエスト
```json
{
  "name": "新規株式会社",
  "address": "東京都新宿区〇〇1-1-1",
  "phone": "03-1111-2222"
}
```

| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| name | string | ○ | 顧客名（最大200文字） |
| address | string | - | 住所（最大500文字） |
| phone | string | - | 電話番号（最大20文字） |

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 51,
    "name": "新規株式会社",
    "address": "東京都新宿区〇〇1-1-1",
    "phone": "03-1111-2222",
    "created_at": "2026-01-18T10:00:00Z",
    "updated_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 9.3 GET /customers/:id
顧客詳細を取得する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "ABC株式会社",
    "address": "東京都渋谷区〇〇1-2-3",
    "phone": "03-1234-5678",
    "created_at": "2026-01-01T00:00:00Z",
    "updated_at": "2026-01-01T00:00:00Z"
  }
}
```

---

### 9.4 PUT /customers/:id
顧客情報を更新する。

#### リクエスト
```json
{
  "name": "ABC株式会社",
  "address": "東京都渋谷区〇〇1-2-3（更新）",
  "phone": "03-1234-9999"
}
```

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "ABC株式会社",
    "address": "東京都渋谷区〇〇1-2-3（更新）",
    "phone": "03-1234-9999",
    "updated_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 9.5 DELETE /customers/:id
顧客を削除する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "顧客を削除しました"
  }
}
```

#### エラー（422 Unprocessable Entity）
```json
{
  "success": false,
  "error": {
    "code": "HAS_REFERENCES",
    "message": "この顧客には訪問記録が存在するため削除できません"
  }
}
```

---

## 10. 営業マスタAPI

### 10.1 GET /sales-persons
営業担当者一覧を取得する。

#### クエリパラメータ
| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| keyword | string | - | 検索キーワード（氏名で部分一致） |
| page | integer | - | ページ番号 |
| per_page | integer | - | 1ページあたりの件数 |

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "山田太郎",
        "email": "yamada@example.com",
        "manager": {
          "id": 3,
          "name": "鈴木部長"
        },
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_pages": 1,
      "total_count": 10
    }
  }
}
```

---

### 10.2 POST /sales-persons
営業担当者を登録する。（上長のみ）

#### リクエスト
```json
{
  "name": "新人営業",
  "email": "newbie@example.com",
  "password": "password123",
  "manager_id": 3
}
```

| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| name | string | ○ | 氏名（最大100文字） |
| email | string | ○ | メールアドレス（一意） |
| password | string | ○ | パスワード（8文字以上） |
| manager_id | integer | - | 上長ID |

#### レスポンス（201 Created）
```json
{
  "success": true,
  "data": {
    "id": 11,
    "name": "新人営業",
    "email": "newbie@example.com",
    "manager_id": 3,
    "created_at": "2026-01-18T10:00:00Z",
    "updated_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 10.3 GET /sales-persons/:id
営業担当者詳細を取得する。

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "山田太郎",
    "email": "yamada@example.com",
    "manager": {
      "id": 3,
      "name": "鈴木部長"
    },
    "subordinates": [],
    "created_at": "2026-01-01T00:00:00Z",
    "updated_at": "2026-01-01T00:00:00Z"
  }
}
```

---

### 10.4 PUT /sales-persons/:id
営業担当者情報を更新する。（上長または本人のみ）

#### リクエスト
```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "password": "newpassword123",
  "manager_id": 3
}
```

| パラメータ | 型 | 必須 | 説明 |
|------------|-----|------|------|
| name | string | ○ | 氏名 |
| email | string | ○ | メールアドレス |
| password | string | - | パスワード（空の場合は変更なし） |
| manager_id | integer | - | 上長ID（上長のみ変更可） |

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "山田太郎",
    "email": "yamada@example.com",
    "manager_id": 3,
    "updated_at": "2026-01-18T10:00:00Z"
  }
}
```

---

### 10.5 DELETE /sales-persons/:id
営業担当者を削除する。（上長のみ）

#### レスポンス（200 OK）
```json
{
  "success": true,
  "data": {
    "message": "営業担当者を削除しました"
  }
}
```

#### エラー（422 Unprocessable Entity）
```json
{
  "success": false,
  "error": {
    "code": "HAS_REFERENCES",
    "message": "この営業担当者には日報が存在するため削除できません"
  }
}
```

---

## 11. エラーコード一覧

| コード | 説明 |
|--------|------|
| INVALID_CREDENTIALS | 認証情報が正しくない |
| UNAUTHORIZED | 認証が必要 |
| FORBIDDEN | 権限がない |
| NOT_FOUND | リソースが見つからない |
| VALIDATION_ERROR | バリデーションエラー |
| DUPLICATE_ENTRY | 重複エラー |
| HAS_REFERENCES | 参照があるため操作不可 |
| INTERNAL_ERROR | サーバー内部エラー |
