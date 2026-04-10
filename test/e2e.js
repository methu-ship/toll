import * as StellarSdk from 'stellar-sdk';
import axios from 'axios';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

async function runE2E() {
    console.log('=== STARTING E2E INTEGRATION TEST ===');
    
    try {
        console.log('Step 1: Starting Agent A (Seller)...');
        // In this environment we run them as separate processes or just call the functions
        // For simplicity in a single script, we'll use the logic directly or via tsx
        await execPromise('npx tsx agents/agent-a.js');
        
        console.log('\nStep 2: Starting Agent B (Buyer)...');
        const { stdout, stderr } = await execPromise('npx tsx agents/agent-b.js');
        
        console.log(stdout);
        if (stderr) console.error(stderr);

        if (stdout.includes('Data received successfully')) {
            console.log('\n=== E2E TEST PASSED ===');
        } else {
            console.log('\n=== E2E TEST FAILED ===');
            process.exit(1);
        }
    } catch (error) {
        console.error('\n=== E2E TEST ERROR ===');
        console.error(error);
        process.exit(1);
    }
}

runE2E();
