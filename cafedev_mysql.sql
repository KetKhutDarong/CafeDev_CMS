-- ============================================================
-- CafeDev Database Schema  (MySQL 8.0+)
-- Converted from PostgreSQL
-- ============================================================

-- ============================================================
-- BRANCHES  (no FK to users yet — created before users)
-- ============================================================
CREATE TABLE branches (
    id          VARCHAR(24) PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20) UNIQUE,
    region      VARCHAR(100),
    manager_id  VARCHAR(24),
    status      VARCHAR(20) DEFAULT 'Active',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- LOCATIONS
-- ============================================================
CREATE TABLE locations (
    id            VARCHAR(24) PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    address       TEXT,
    address_url   TEXT,
    phone         VARCHAR(30),
    hours         VARCHAR(50),
    image         TEXT,
    status        VARCHAR(20) DEFAULT 'Active',
    branch_id     VARCHAR(24),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_locations_branch FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- ============================================================
-- USERS  (staff + customers unified)
-- ============================================================
CREATE TABLE users (
    id                        VARCHAR(24) PRIMARY KEY,
    name                      VARCHAR(100),
    email                     VARCHAR(150) UNIQUE NOT NULL,
    password                  TEXT,
    role                      VARCHAR(30),
    status                    VARCHAR(20) DEFAULT 'active',
    image                     TEXT,
    bio                       TEXT,
    phone                     VARCHAR(30),
    hourly_rate               DECIMAL(8,2),
    total_hours               DECIMAL(8,2),
    points                    INT DEFAULT 0,
    total_spent               DECIMAL(10,2) DEFAULT 0,
    membership_level          VARCHAR(30),
    permissions               JSON,
    schedule                  JSON,
    notification_preferences  JSON,
    is_email_verified         TINYINT(1) DEFAULT 0,
    last_visit                DATETIME,
    created_at                DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at                DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add manager FK to branches now that users exists
ALTER TABLE branches
    ADD CONSTRAINT fk_branches_manager FOREIGN KEY (manager_id) REFERENCES users(id);

-- ============================================================
-- CUSTOMERS
-- ============================================================
CREATE TABLE customers (
    id               VARCHAR(24) PRIMARY KEY,
    user_id          VARCHAR(24) UNIQUE,
    first_name       VARCHAR(60),
    last_name        VARCHAR(60),
    email            VARCHAR(150) UNIQUE,
    phone            VARCHAR(30),
    date_of_birth    DATE,
    gender           VARCHAR(20),
    address          TEXT,
    points           INT DEFAULT 0,
    total_spent      DECIMAL(10,2) DEFAULT 0,
    membership_level VARCHAR(30) DEFAULT 'Bronze',
    last_visit       DATETIME,
    notes            TEXT,
    status           VARCHAR(20) DEFAULT 'active',
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_customers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- EMPLOYEES
-- ============================================================
CREATE TABLE employees (
    id                VARCHAR(24) PRIMARY KEY,
    employee_id       VARCHAR(20) UNIQUE,
    first_name        VARCHAR(60) NOT NULL,
    last_name         VARCHAR(60),
    email             VARCHAR(150) UNIQUE,
    phone             VARCHAR(30),
    role              VARCHAR(50),
    status            VARCHAR(20) DEFAULT 'active',
    hourly_rate       DECIMAL(8,2),
    total_hours_week  DECIMAL(6,2),
    hired_at          VARCHAR(20),
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE categories (
    id          VARCHAR(24) PRIMARY KEY,
    name        VARCHAR(60) UNIQUE NOT NULL,
    icon        VARCHAR(60),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- MENU ITEMS
-- ============================================================
CREATE TABLE menu_items (
    id                VARCHAR(24) PRIMARY KEY,
    location_id       VARCHAR(24),
    category          VARCHAR(60),
    name              VARCHAR(150) NOT NULL,
    description       TEXT,
    price             DECIMAL(8,2) NOT NULL,
    image             TEXT,
    status            VARCHAR(20) DEFAULT 'Active',
    is_promotion      TINYINT(1) DEFAULT 0,
    promotion_label   VARCHAR(30),
    promotion_price   DECIMAL(8,2),
    stock_quantity    INT,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_menu_items_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

CREATE TABLE menu_item_variants (
    id            VARCHAR(24) PRIMARY KEY,
    menu_item_id  VARCHAR(24) NOT NULL,
    name          VARCHAR(30) NOT NULL,
    price         DECIMAL(8,2) NOT NULL,
    CONSTRAINT fk_variants_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

CREATE TABLE menu_item_modifiers (
    id            VARCHAR(24) PRIMARY KEY,
    menu_item_id  VARCHAR(24) NOT NULL,
    name          VARCHAR(80) NOT NULL,
    price         DECIMAL(8,2) NOT NULL,
    CONSTRAINT fk_modifiers_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- ============================================================
-- INVENTORY ITEMS  (global catalogue)
-- ============================================================
CREATE TABLE inventory_items (
    id            VARCHAR(24) PRIMARY KEY,
    sku           VARCHAR(30) UNIQUE,
    name          VARCHAR(100) NOT NULL,
    category      VARCHAR(60),
    unit          VARCHAR(20),
    quantity      DECIMAL(10,2) DEFAULT 0,
    max_quantity  DECIMAL(10,2),
    threshold     DECIMAL(10,2),
    status        VARCHAR(30) DEFAULT 'in-stock',
    supplier      VARCHAR(100),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- INVENTORIES  (location-level stock)
-- ============================================================
CREATE TABLE inventories (
    id            VARCHAR(24) PRIMARY KEY,
    location_id   VARCHAR(24),
    name          VARCHAR(100) NOT NULL,
    category      VARCHAR(60),
    unit          VARCHAR(20),
    quantity      DECIMAL(10,2) DEFAULT 0,
    max_quantity  DECIMAL(10,2),
    threshold     DECIMAL(10,2),
    status        VARCHAR(30) DEFAULT 'In Stock',
    supplier      VARCHAR(100),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inventories_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- INVENTORY LOGS
-- ============================================================
CREATE TABLE inventory_logs (
    id                 VARCHAR(24) PRIMARY KEY,
    inventory_id       VARCHAR(24),
    item_name          VARCHAR(100),
    location_id        VARCHAR(24),
    user_id            VARCHAR(24),
    user_name          VARCHAR(100),
    `type`             VARCHAR(10) NOT NULL,
    amount             DECIMAL(10,2) NOT NULL,
    previous_quantity  DECIMAL(10,2),
    new_quantity       DECIMAL(10,2),
    reason             VARCHAR(200),
    created_at         DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at         DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inv_logs_inventory FOREIGN KEY (inventory_id) REFERENCES inventories(id),
    CONSTRAINT fk_inv_logs_location  FOREIGN KEY (location_id)  REFERENCES locations(id),
    CONSTRAINT fk_inv_logs_user      FOREIGN KEY (user_id)      REFERENCES users(id)
);

-- ============================================================
-- STOCK TRANSFERS
-- ============================================================
CREATE TABLE stock_transfers (
    id                   VARCHAR(24) PRIMARY KEY,
    from_location_id     VARCHAR(24),
    to_location_id       VARCHAR(24),
    inventory_item_id    VARCHAR(24),
    quantity             DECIMAL(10,2) NOT NULL,
    status               VARCHAR(30) DEFAULT 'Pending',
    requested_by         VARCHAR(24),
    approved_by          VARCHAR(24),
    notes                TEXT,
    created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_st_from     FOREIGN KEY (from_location_id)  REFERENCES locations(id),
    CONSTRAINT fk_st_to       FOREIGN KEY (to_location_id)    REFERENCES locations(id),
    CONSTRAINT fk_st_item     FOREIGN KEY (inventory_item_id) REFERENCES inventory_items(id),
    CONSTRAINT fk_st_req_by   FOREIGN KEY (requested_by)      REFERENCES users(id),
    CONSTRAINT fk_st_appr_by  FOREIGN KEY (approved_by)       REFERENCES users(id)
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE orders (
    id                  VARCHAR(24) PRIMARY KEY,
    order_number        VARCHAR(60) UNIQUE NOT NULL,
    location_id         VARCHAR(24),
    customer_id         VARCHAR(24),
    customer_name       VARCHAR(100),
    customer_email      VARCHAR(150),
    cashier_id          VARCHAR(24),
    barista_id          VARCHAR(24),
    `type`              VARCHAR(20),
    order_type          VARCHAR(20),
    table_number        VARCHAR(10),
    status              VARCHAR(30) DEFAULT 'Pending',
    payment_status      VARCHAR(20) DEFAULT 'Pending',
    payment_method      VARCHAR(30),
    subtotal            DECIMAL(10,4) DEFAULT 0,
    tax                 DECIMAL(10,4) DEFAULT 0,
    service_charge      DECIMAL(10,4) DEFAULT 0,
    discount            DECIMAL(10,4) DEFAULT 0,
    total               DECIMAL(10,4) DEFAULT 0,
    inventory_deducted  TINYINT(1) DEFAULT 0,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_location  FOREIGN KEY (location_id)  REFERENCES locations(id),
    CONSTRAINT fk_orders_customer  FOREIGN KEY (customer_id)  REFERENCES users(id),
    CONSTRAINT fk_orders_cashier   FOREIGN KEY (cashier_id)   REFERENCES users(id),
    CONSTRAINT fk_orders_barista   FOREIGN KEY (barista_id)   REFERENCES users(id)
);

-- Order line items
CREATE TABLE order_items (
    id                  VARCHAR(24) PRIMARY KEY,
    order_id            VARCHAR(24) NOT NULL,
    name                VARCHAR(150) NOT NULL,
    category            VARCHAR(60),
    quantity            INT NOT NULL DEFAULT 1,
    price               DECIMAL(8,2) NOT NULL,
    size                VARCHAR(10),
    selected_variant    JSON,
    selected_modifiers  JSON,
    customizations      JSON,
    toppings            JSON,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLES  (physical cafe tables)
-- ============================================================
CREATE TABLE tables (
    id               VARCHAR(24) PRIMARY KEY,
    location_id      VARCHAR(24),
    number           VARCHAR(10) NOT NULL,
    capacity         INT,
    status           VARCHAR(20) DEFAULT 'Available',
    current_order_id VARCHAR(24),
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tables_location      FOREIGN KEY (location_id)      REFERENCES locations(id),
    CONSTRAINT fk_tables_current_order FOREIGN KEY (current_order_id) REFERENCES orders(id)
);

-- ============================================================
-- COUPONS
-- ============================================================
CREATE TABLE coupons (
    id               VARCHAR(24) PRIMARY KEY,
    location_id      VARCHAR(24),
    code             VARCHAR(50) UNIQUE NOT NULL,
    description      TEXT,
    `type`           VARCHAR(20) NOT NULL,
    `value`          DECIMAL(8,2) NOT NULL,
    min_order_amount DECIMAL(8,2) DEFAULT 0,
    start_date       DATETIME,
    end_date         DATETIME,
    active           TINYINT(1) DEFAULT 1,
    usage_count      INT DEFAULT 0,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_coupons_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- PROMOTIONS
-- ============================================================
CREATE TABLE promotions (
    id             VARCHAR(24) PRIMARY KEY,
    location_id    VARCHAR(24),
    name           VARCHAR(100) NOT NULL,
    name_km        VARCHAR(200),
    description    TEXT,
    description_km TEXT,
    `type`         VARCHAR(20) NOT NULL,
    `value`        DECIMAL(8,2) NOT NULL,
    target_type    VARCHAR(30),
    target_ids     JSON,
    days_of_week   JSON,
    start_time     TIME,
    end_time       TIME,
    is_active      TINYINT(1) DEFAULT 1,
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_promotions_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- GIFT CARDS
-- ============================================================
CREATE TABLE gift_cards (
    id           VARCHAR(24) PRIMARY KEY,
    card_number  VARCHAR(20) UNIQUE NOT NULL,
    pin          VARCHAR(10) NOT NULL,
    balance      DECIMAL(10,2) DEFAULT 0,
    status       VARCHAR(20) DEFAULT 'Active',
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- REDEMPTIONS
-- ============================================================
CREATE TABLE redemptions (
    id           VARCHAR(24) PRIMARY KEY,
    user_id      VARCHAR(24),
    user_name    VARCHAR(100),
    location_id  VARCHAR(24),
    reward_name  VARCHAR(100),
    cost         INT NOT NULL,
    status       VARCHAR(20) DEFAULT 'Pending',
    redeemed_at  DATETIME,
    claimed_at   DATETIME,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_redemptions_user     FOREIGN KEY (user_id)     REFERENCES users(id),
    CONSTRAINT fk_redemptions_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- FEEDBACKS
-- ============================================================
CREATE TABLE feedbacks (
    id            VARCHAR(24) PRIMARY KEY,
    order_id      VARCHAR(24),
    order_number  VARCHAR(60),
    customer_id   VARCHAR(24),
    customer_name VARCHAR(100),
    location_id   VARCHAR(24),
    rating        TINYINT CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT,
    status        VARCHAR(20) DEFAULT 'New',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedbacks_order    FOREIGN KEY (order_id)    REFERENCES orders(id),
    CONSTRAINT fk_feedbacks_customer FOREIGN KEY (customer_id) REFERENCES users(id),
    CONSTRAINT fk_feedbacks_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id           VARCHAR(24) PRIMARY KEY,
    user_id      VARCHAR(24),
    location_id  VARCHAR(24),
    title        VARCHAR(150) NOT NULL,
    message      TEXT,
    `type`       VARCHAR(20),
    category     VARCHAR(30),
    `read`       TINYINT(1) DEFAULT 0,
    link         VARCHAR(200),
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user     FOREIGN KEY (user_id)     REFERENCES users(id),
    CONSTRAINT fk_notifications_location FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- ============================================================
-- SUPPORT REQUESTS
-- ============================================================
CREATE TABLE support_requests (
    id          VARCHAR(24) PRIMARY KEY,
    user_id     VARCHAR(24),
    name        VARCHAR(100),
    email       VARCHAR(150),
    subject     VARCHAR(200),
    message     TEXT,
    category    VARCHAR(50),
    status      VARCHAR(20) DEFAULT 'Open',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================================
-- VERIFICATIONS
-- ============================================================
CREATE TABLE verifications (
    id          VARCHAR(24) PRIMARY KEY,
    user_id     VARCHAR(24),
    phone       VARCHAR(30),
    email       VARCHAR(150),
    `type`      VARCHAR(20) DEFAULT 'phone',
    otp         VARCHAR(10) NOT NULL,
    expiry      DATETIME NOT NULL,
    verified    TINYINT(1) DEFAULT 0,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_verifications_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================================
-- SETTINGS
-- ============================================================
CREATE TABLE settings (
    id          VARCHAR(24) PRIMARY KEY,
    `key`       VARCHAR(100) UNIQUE NOT NULL,
    `value`     TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_menu_items_location      ON menu_items(location_id);
CREATE INDEX idx_menu_items_category      ON menu_items(category);
CREATE INDEX idx_orders_location          ON orders(location_id);
CREATE INDEX idx_orders_customer          ON orders(customer_id);
CREATE INDEX idx_orders_status            ON orders(status);
CREATE INDEX idx_orders_created_at        ON orders(created_at);
CREATE INDEX idx_order_items_order        ON order_items(order_id);
CREATE INDEX idx_inventories_location     ON inventories(location_id);
CREATE INDEX idx_inventory_logs_inventory ON inventory_logs(inventory_id);
CREATE INDEX idx_tables_location          ON tables(location_id);
CREATE INDEX idx_notifications_user       ON notifications(user_id);
CREATE INDEX idx_notifications_location   ON notifications(location_id);
CREATE INDEX idx_feedbacks_order          ON feedbacks(order_id);
CREATE INDEX idx_feedbacks_customer       ON feedbacks(customer_id);
CREATE INDEX idx_redemptions_user         ON redemptions(user_id);
CREATE INDEX idx_coupons_code             ON coupons(code);
CREATE INDEX idx_gift_cards_number        ON gift_cards(card_number);
CREATE INDEX idx_customers_user           ON customers(user_id);
CREATE INDEX idx_customers_email          ON customers(email);
CREATE INDEX idx_locations_branch         ON locations(branch_id);
