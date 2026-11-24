// Test PostgreSQL Connection
import pg from 'pg';
const { Client } = pg;

const testConnection = async () => {
  // Test configurations
  const configs = [
    {
      name: 'Default postgres user',
      config: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'postgres',
        database: 'postgres'
      }
    },
    {
      name: 'Empty password',
      config: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: '',
        database: 'postgres'
      }
    },
    {
      name: 'Admin user',
      config: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'admin',
        database: 'postgres'
      }
    }
  ];

  console.log('🔍 Testing PostgreSQL Connection...\n');

  for (const { name, config } of configs) {
    const client = new Client(config);
    
    try {
      console.log(`Testing: ${name}`);
      console.log(`Connection: postgres://${config.user}:***@${config.host}:${config.port}/${config.database}`);
      
      await client.connect();
      
      const result = await client.query('SELECT version()');
      
      console.log('✅ CONNECTION SUCCESSFUL!');
      console.log(`   PostgreSQL Version: ${result.rows[0].version.split(',')[0]}`);
      
      // Test if anatomy_ai database exists
      const dbCheck = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = 'anatomy_ai'"
      );
      
      if (dbCheck.rows.length > 0) {
        console.log('✅ Database "anatomy_ai" already exists');
      } else {
        console.log('⚠️  Database "anatomy_ai" does NOT exist - need to create it');
        console.log('\nRun this command to create:');
        console.log(`   "C:\\Program Files\\PostgreSQL\\13\\bin\\psql.exe" -U ${config.user} -c "CREATE DATABASE anatomy_ai;"`);
      }
      
      await client.end();
      
      console.log('\n✅ Use this configuration in your .env:');
      console.log(`DATABASE_URL="postgresql://${config.user}:${config.password}@${config.host}:${config.port}/anatomy_ai?schema=public"`);
      console.log('\n==============================================\n');
      
      process.exit(0);
    } catch (error) {
      console.log(`❌ FAILED: ${error.message}`);
      console.log('');
      await client.end().catch(() => {});
    }
  }
  
  console.log('\n❌ All connection attempts failed!');
  console.log('\nPossible solutions:');
  console.log('1. Check if PostgreSQL service is running');
  console.log('2. Verify your PostgreSQL password');
  console.log('3. Check PostgreSQL port (default: 5432)');
  console.log('4. Ensure pg_hba.conf allows local connections');
  console.log('\nTo check service status:');
  console.log('   Get-Service -Name "postgresql*"');
  
  process.exit(1);
};

testConnection();
