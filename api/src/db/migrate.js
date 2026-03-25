const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function migrate() {
  console.log('Running AfroSwap migrations...');
  
  try {
    // Read and execute schema
    const schema = fs.readFileSync(
      path.join(__dirname, '../../database/schema.sql'),
      'utf8'
    );
    await pool.query(schema);
    console.log('✅ Schema migrated');
    
    // Execute escrow secrets
    const escrowSecrets = fs.readFileSync(
      path.join(__dirname, '../../database/escrow_secrets.sql'),
      'utf8'
    );
    await pool.query(escrowSecrets);
    console.log('✅ Escrow secrets table migrated');
    
    console.log('🎉 All migrations complete!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
