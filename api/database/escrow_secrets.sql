-- Add escrow_secrets table for storing escrow account secrets
CREATE TABLE IF NOT EXISTS escrow_secrets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    escrow_secret VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(order_id)
);

CREATE INDEX IF NOT EXISTS idx_escrow_secrets_order ON escrow_secrets(order_id);
