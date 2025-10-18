-- Migration: Add paymentType field to payment_transactions table
-- Created: 2025-10-19
-- Purpose: Support advanced payment type distinction (bank vs cash)

ALTER TABLE payment_transactions 
ADD COLUMN payment_type VARCHAR(20) NOT NULL DEFAULT 'bank';

-- Add comment for documentation
COMMENT ON COLUMN payment_transactions.payment_type IS 'Type of payment processing: bank (we received money) or cash (intermediary received money directly)';

-- Update existing records to have default payment_type
UPDATE payment_transactions 
SET payment_type = 'bank' 
WHERE payment_type IS NULL OR payment_type = '';

-- Add check constraint to ensure valid payment types
ALTER TABLE payment_transactions 
ADD CONSTRAINT chk_payment_type 
CHECK (payment_type IN ('bank', 'cash'));
