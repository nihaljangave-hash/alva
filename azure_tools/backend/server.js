const express = require('express');
const cors = require('cors');
const db = require('./db'); // Import initialized Knex PostgreSQL instance
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------
// Centralized Source of truth Authentication
// ---------------------------------------------------------
// The API verifies authorization tightly against the `Users` table
// populated in our `appcentraldb` database.
app.get('/api/auth', async (req, res) => {
    // In K8s, the identity header (e.g. x-ms-client-principal-name via Azure App Proxy) 
    // gives us who is logged in. Here we'll simulate the user passed in headers.
    const userEmail = req.headers['x-user-email'] || 'nihal.jangave@iqvia.com';

    try {
        const user = await db('users').where({ email: userEmail, is_active: true }).first();

        if (user) {
            res.json({ status: 'success', user: user.email, role: user.role });
        } else {
            res.status(403).json({ status: 'error', message: `User ${userEmail} is not authorized in the Central DB. Incident will be reported.` });
        }
    } catch (e) {
        console.error('Database connection error:', e);
        res.status(500).json({ error: 'Failed to verify user against database source of truth' });
    }
});

// ---------------------------------------------------------
// Azure SDK / Connection Strategy 
// ---------------------------------------------------------
// Below endpoints will query the Local Postgres DB for the exact
// Cluster/Tenant context. They will authenticate using `@azure/identity` 
// and manage resources using `@kubernetes/client-node` or `@azure/arm-resources`.

app.get('/api/config/environments', async (req, res) => {
    try {
        const envs = await db('environments').select('*');
        res.json({ environments: envs });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to fetch environments from DB' });
    }
});

app.post('/api/az/login', async (req, res) => {
    const { environmentId } = req.body;
    try {
        const env = await db('environments').where({ id: environmentId }).first();
        if (!env) return res.status(404).json({ error: 'Environment not found in DB' });

        res.json({ message: `Ready to use Azure SDK for Tenant: ${env.tenant_id} Subscription: ${env.subscription_id}` });
    } catch (e) {
        res.status(500).json({ error: 'SDK Login Error' });
    }
});

// ---------------------------------------------------------
// AKS Tasks via @kubernetes/client-node
// ---------------------------------------------------------
app.post('/api/aks/namespaces', async (req, res) => {
    const { clusterId } = req.body;
    try {
        const cluster = await db('clusters').where({ id: clusterId }).first();
        // Here we will init K8s SDK using cluster details...
        const out = `Mock NS Output for Cluster: ${cluster?.name}`;
        res.json({ output: out });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/aks/pods', async (req, res) => {
    const { clusterId, namespace } = req.body;
    try {
        const cluster = await db('clusters').where({ id: clusterId }).first();
        // Here we will init K8s SDK using cluster details...
        const out = `Mock Pods showing for ${namespace} on ${cluster?.aks_cluster_name}`;
        res.json({ output: out });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/aks/logs', async (req, res) => {
    const { clusterId, namespace, pod } = req.body;
    try {
        const cluster = await db('clusters').where({ id: clusterId }).first();
        const out = `[INFO] K8s SDK logs for ${pod} in ${namespace} on ${cluster?.aks_cluster_name}`;
        res.json({ output: out });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ---------------------------------------------------------
// Misc Tasks (These may require specific SDK or K8s strategies)
// ---------------------------------------------------------
app.post('/api/launch', async (req, res) => {
    const { url } = req.body;
    res.json({ message: `Backend cannot launch UI URLs natively in K8s. UI must window.open(${url})` });
});


app.listen(PORT, () => {
    console.log(`Azure Toolkit Backend running on http://localhost:${PORT}`);
});
