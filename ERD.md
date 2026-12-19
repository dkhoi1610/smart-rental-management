# Thiết kế Cơ sở dữ liệu & Sơ đồ Thực thể – Liên kết (ERD)

Hệ thống **Quản lý Nhà trọ (NhàTrọPro)** gồm 14 thực thể chính đáp ứng đầy đủ 14 phân hệ nghiệp vụ và các chức năng nâng cao.

## Sơ đồ ERD (Mermaid)

```mermaid
erDiagram
    TAI_KHOAN ||--o{ KHU_TRO : "quan ly"
    TAI_KHOAN ||--o| NGUOI_THUE : "lien ket"
    KHU_TRO ||--o{ PHONG_TRO : "chua"
    PHONG_TRO ||--o{ HOP_DONG : "co"
    NGUOI_THUE ||--o{ HOP_DONG : "ky"
    PHONG_TRO ||--o{ DIEN_NUOC : "ghi chi so"
    PHONG_TRO ||--o{ HOA_DON : "phat sinh"
    NGUOI_THUE ||--o{ HOA_DON : "thanh toan"
    HOA_DON ||--o{ THANH_TOAN : "ghi nhan"
    PHONG_TRO ||--o{ SU_CO : "bao cao"
    PHONG_TRO ||--o{ TAI_SAN : "ban giao"
    PHONG_TRO ||--o{ LICH_XEM_PHONG : "dat lich"

    TAI_KHOAN {
        string id PK
        string username
        string password
        string full_name
        string phone
        string role
        boolean active
    }
    KHU_TRO {
        string id PK
        string name
        string address
        int floors
        string manager
    }
    PHONG_TRO {
        string id PK
        string area_id FK
        string code
        int floor
        number price
        number area_m2
        string status
        boolean listed
    }
    NGUOI_THUE {
        string id PK
        string full_name
        string cccd
        string phone
        string hometown
        string room_id FK
    }
    HOP_DONG {
        string id PK
        string code
        string room_id FK
        string tenant_id FK
        date start_date
        date end_date
        number rent_price
        number deposit
        string status
    }
    HOA_DON {
        string id PK
        string code
        string room_id FK
        string tenant_id FK
        string month
        number total
        number paid
        string status
    }
    THANH_TOAN {
        string id PK
        string invoice_id FK
        date payment_date
        number amount
        string method
    }
    DIEN_NUOC {
        string id PK
        string room_id FK
        string month
        int elec_old
        int elec_new
        int water_old
        int water_new
    }
```
