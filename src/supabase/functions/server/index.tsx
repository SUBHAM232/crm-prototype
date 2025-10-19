import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper function to verify user authentication
async function verifyUser(authHeader: string | null) {
  if (!authHeader) return null;
  const accessToken = authHeader.split(' ')[1];
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;
  
  // Get user profile with role
  const profile = await kv.get(`users:${user.email}`);
  return { ...user, profile };
}

// Health check endpoint
app.get("/make-server-eddfa427/health", (c) => {
  return c.json({ status: "ok" });
});

// ===== AUTH ENDPOINTS =====

// Signup with role
app.post("/make-server-eddfa427/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    
    // Create user with email confirmation (auto-confirmed since email server not configured)
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true
    });
    
    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }
    
    // Store user profile with role
    await kv.set(`users:${email}`, {
      id: data.user.id,
      email,
      name,
      role: role || 'agent', // admin, management, or agent
      createdAt: new Date().toISOString()
    });
    
    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// Get current user profile
app.get("/make-server-eddfa427/profile", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  return c.json({ profile: user.profile });
});

// ===== CLIENTS ENDPOINTS =====

// Get all clients
app.get("/make-server-eddfa427/clients", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const clients = await kv.getByPrefix('clients:');
    return c.json({ clients: clients || [] });
  } catch (error) {
    console.log(`Get clients error: ${error}`);
    return c.json({ error: 'Failed to fetch clients' }, 500);
  }
});

// Create client
app.post("/make-server-eddfa427/clients", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const clientData = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const client = {
      id,
      ...clientData,
      createdAt: new Date().toISOString(),
      createdBy: user.email,
      status: clientData.status || 'active'
    };
    
    await kv.set(`clients:${id}`, client);
    return c.json({ success: true, client });
  } catch (error) {
    console.log(`Create client error: ${error}`);
    return c.json({ error: 'Failed to create client' }, 500);
  }
});

// Update client
app.put("/make-server-eddfa427/clients/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    const existing = await kv.get(`clients:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Client not found' }, 404);
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
      updatedBy: user.email
    };
    
    await kv.set(`clients:${id}`, updated);
    return c.json({ success: true, client: updated });
  } catch (error) {
    console.log(`Update client error: ${error}`);
    return c.json({ error: 'Failed to update client' }, 500);
  }
});

// Delete client
app.delete("/make-server-eddfa427/clients/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role !== 'admin') {
    return c.json({ error: 'Only admins can delete clients' }, 403);
  }
  
  try {
    const id = c.req.param('id');
    await kv.del(`clients:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete client error: ${error}`);
    return c.json({ error: 'Failed to delete client' }, 500);
  }
});

// ===== LEADS ENDPOINTS =====

// Get all leads
app.get("/make-server-eddfa427/leads", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const leads = await kv.getByPrefix('leads:');
    return c.json({ leads: leads || [] });
  } catch (error) {
    console.log(`Get leads error: ${error}`);
    return c.json({ error: 'Failed to fetch leads' }, 500);
  }
});

// Create lead
app.post("/make-server-eddfa427/leads", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const leadData = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const lead = {
      id,
      ...leadData,
      createdAt: new Date().toISOString(),
      createdBy: user.email,
      status: leadData.status || 'new',
      assignedTo: leadData.assignedTo || user.email
    };
    
    await kv.set(`leads:${id}`, lead);
    return c.json({ success: true, lead });
  } catch (error) {
    console.log(`Create lead error: ${error}`);
    return c.json({ error: 'Failed to create lead' }, 500);
  }
});

// Update lead
app.put("/make-server-eddfa427/leads/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    const existing = await kv.get(`leads:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Lead not found' }, 404);
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
      updatedBy: user.email
    };
    
    await kv.set(`leads:${id}`, updated);
    return c.json({ success: true, lead: updated });
  } catch (error) {
    console.log(`Update lead error: ${error}`);
    return c.json({ error: 'Failed to update lead' }, 500);
  }
});

// ===== INTERACTIONS ENDPOINTS =====

// Get interactions (optionally filtered by clientId or leadId)
app.get("/make-server-eddfa427/interactions", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const clientId = c.req.query('clientId');
    const leadId = c.req.query('leadId');
    
    const allInteractions = await kv.getByPrefix('interactions:');
    
    let filtered = allInteractions || [];
    if (clientId) {
      filtered = filtered.filter((int: any) => int.clientId === clientId);
    }
    if (leadId) {
      filtered = filtered.filter((int: any) => int.leadId === leadId);
    }
    
    return c.json({ interactions: filtered });
  } catch (error) {
    console.log(`Get interactions error: ${error}`);
    return c.json({ error: 'Failed to fetch interactions' }, 500);
  }
});

// Create interaction
app.post("/make-server-eddfa427/interactions", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const interactionData = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const interaction = {
      id,
      ...interactionData,
      createdAt: new Date().toISOString(),
      createdBy: user.email
    };
    
    await kv.set(`interactions:${id}`, interaction);
    return c.json({ success: true, interaction });
  } catch (error) {
    console.log(`Create interaction error: ${error}`);
    return c.json({ error: 'Failed to create interaction' }, 500);
  }
});

// ===== AI CALLS ENDPOINTS =====

// Initiate AI call
app.post("/make-server-eddfa427/calls/initiate", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const { recipientId, recipientType, scriptId, phoneNumber, purpose } = await c.req.json();
    const callId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Get call script
    const script = await kv.get(`call-scripts:${scriptId}`) || {};
    
    // Simulate AI call (in production, this would integrate with services like Twilio, Vonage, or OpenAI Realtime API)
    const call = {
      id: callId,
      recipientId,
      recipientType, // 'client' or 'lead'
      scriptId,
      phoneNumber,
      purpose,
      status: 'initiated',
      initiatedBy: user.email,
      initiatedAt: new Date().toISOString(),
      script: script.content || '',
      language: script.language || 'en-US',
      // Simulated call data
      duration: Math.floor(Math.random() * 300) + 60, // 60-360 seconds
      transcript: null,
      sentiment: null,
      summary: null
    };
    
    await kv.set(`calls:${callId}`, call);
    
    // After a simulated delay, mark as completed with AI-generated data
    setTimeout(async () => {
      const completedCall = {
        ...call,
        status: 'completed',
        completedAt: new Date().toISOString(),
        transcript: generateSimulatedTranscript(purpose),
        sentiment: generateSentiment(),
        summary: `Call completed successfully. ${purpose}. Customer ${generateSentiment().overall} about the interaction.`
      };
      await kv.set(`calls:${callId}`, completedCall);
      
      // Log as interaction
      await kv.set(`interactions:${callId}`, {
        id: callId,
        type: 'call',
        clientId: recipientType === 'client' ? recipientId : null,
        leadId: recipientType === 'lead' ? recipientId : null,
        channel: 'voice',
        direction: 'outbound',
        duration: completedCall.duration,
        sentiment: completedCall.sentiment,
        summary: completedCall.summary,
        createdAt: call.initiatedAt,
        createdBy: user.email
      });
    }, 2000);
    
    return c.json({ success: true, call });
  } catch (error) {
    console.log(`Initiate call error: ${error}`);
    return c.json({ error: 'Failed to initiate call' }, 500);
  }
});

// Get call logs
app.get("/make-server-eddfa427/calls", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const calls = await kv.getByPrefix('calls:');
    return c.json({ calls: calls || [] });
  } catch (error) {
    console.log(`Get calls error: ${error}`);
    return c.json({ error: 'Failed to fetch calls' }, 500);
  }
});

// Get call by ID
app.get("/make-server-eddfa427/calls/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const id = c.req.param('id');
    const call = await kv.get(`calls:${id}`);
    
    if (!call) {
      return c.json({ error: 'Call not found' }, 404);
    }
    
    return c.json({ call });
  } catch (error) {
    console.log(`Get call error: ${error}`);
    return c.json({ error: 'Failed to fetch call' }, 500);
  }
});

// ===== CALL SCRIPTS ENDPOINTS =====

// Get all call scripts
app.get("/make-server-eddfa427/call-scripts", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const scripts = await kv.getByPrefix('call-scripts:');
    return c.json({ scripts: scripts || [] });
  } catch (error) {
    console.log(`Get call scripts error: ${error}`);
    return c.json({ error: 'Failed to fetch call scripts' }, 500);
  }
});

// Create call script
app.post("/make-server-eddfa427/call-scripts", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role === 'agent') {
    return c.json({ error: 'Agents cannot create call scripts' }, 403);
  }
  
  try {
    const scriptData = await c.req.json();
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const script = {
      id,
      ...scriptData,
      createdAt: new Date().toISOString(),
      createdBy: user.email
    };
    
    await kv.set(`call-scripts:${id}`, script);
    return c.json({ success: true, script });
  } catch (error) {
    console.log(`Create call script error: ${error}`);
    return c.json({ error: 'Failed to create call script' }, 500);
  }
});

// Update call script
app.put("/make-server-eddfa427/call-scripts/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role === 'agent') {
    return c.json({ error: 'Agents cannot update call scripts' }, 403);
  }
  
  try {
    const id = c.req.param('id');
    const updates = await c.req.json();
    const existing = await kv.get(`call-scripts:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Script not found' }, 404);
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
      updatedBy: user.email
    };
    
    await kv.set(`call-scripts:${id}`, updated);
    return c.json({ success: true, script: updated });
  } catch (error) {
    console.log(`Update call script error: ${error}`);
    return c.json({ error: 'Failed to update call script' }, 500);
  }
});

// Delete call script
app.delete("/make-server-eddfa427/call-scripts/:id", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role !== 'admin') {
    return c.json({ error: 'Only admins can delete call scripts' }, 403);
  }
  
  try {
    const id = c.req.param('id');
    await kv.del(`call-scripts:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete call script error: ${error}`);
    return c.json({ error: 'Failed to delete call script' }, 500);
  }
});

// ===== ANALYTICS ENDPOINTS =====

// Get dashboard statistics (role-specific)
app.get("/make-server-eddfa427/dashboard-stats", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  try {
    const role = user.profile?.role;
    
    const [clients, leads, calls, interactions] = await Promise.all([
      kv.getByPrefix('clients:'),
      kv.getByPrefix('leads:'),
      kv.getByPrefix('calls:'),
      kv.getByPrefix('interactions:')
    ]);
    
    const stats: any = {
      totalClients: clients?.length || 0,
      totalLeads: leads?.length || 0,
      totalCalls: calls?.length || 0,
      totalInteractions: interactions?.length || 0
    };
    
    // Role-specific stats
    if (role === 'agent') {
      stats.myLeads = leads?.filter((l: any) => l.assignedTo === user.email).length || 0;
      stats.myCalls = calls?.filter((c: any) => c.initiatedBy === user.email).length || 0;
      stats.todayCalls = calls?.filter((c: any) => 
        c.initiatedBy === user.email && 
        new Date(c.initiatedAt).toDateString() === new Date().toDateString()
      ).length || 0;
    }
    
    if (role === 'management' || role === 'admin') {
      const today = new Date().toDateString();
      stats.todayInteractions = interactions?.filter((i: any) => 
        new Date(i.createdAt).toDateString() === today
      ).length || 0;
      
      stats.leadConversionRate = leads?.length > 0 
        ? ((leads.filter((l: any) => l.status === 'converted').length / leads.length) * 100).toFixed(1)
        : 0;
      
      stats.averageSentiment = calls?.length > 0
        ? (calls.reduce((acc: number, c: any) => {
            const score = c.sentiment?.score || 0;
            return acc + score;
          }, 0) / calls.filter((c: any) => c.sentiment).length).toFixed(2)
        : 0;
    }
    
    if (role === 'admin') {
      const users = await kv.getByPrefix('users:');
      stats.totalUsers = users?.length || 0;
      stats.activeAgents = users?.filter((u: any) => u.role === 'agent').length || 0;
    }
    
    return c.json({ stats });
  } catch (error) {
    console.log(`Get dashboard stats error: ${error}`);
    return c.json({ error: 'Failed to fetch dashboard stats' }, 500);
  }
});

// Get analytics data
app.get("/make-server-eddfa427/analytics", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role === 'agent') {
    return c.json({ error: 'Agents do not have access to full analytics' }, 403);
  }
  
  try {
    const [calls, interactions, leads] = await Promise.all([
      kv.getByPrefix('calls:'),
      kv.getByPrefix('interactions:'),
      kv.getByPrefix('leads:')
    ]);
    
    // Calculate analytics
    const analytics = {
      callStats: {
        total: calls?.length || 0,
        completed: calls?.filter((c: any) => c.status === 'completed').length || 0,
        failed: calls?.filter((c: any) => c.status === 'failed').length || 0,
        averageDuration: calls?.length > 0 
          ? Math.round(calls.reduce((acc: number, c: any) => acc + (c.duration || 0), 0) / calls.length)
          : 0
      },
      sentimentDistribution: {
        positive: calls?.filter((c: any) => c.sentiment?.overall === 'positive').length || 0,
        neutral: calls?.filter((c: any) => c.sentiment?.overall === 'neutral').length || 0,
        negative: calls?.filter((c: any) => c.sentiment?.overall === 'negative').length || 0
      },
      channelBreakdown: {
        voice: interactions?.filter((i: any) => i.channel === 'voice').length || 0,
        sms: interactions?.filter((i: any) => i.channel === 'sms').length || 0,
        whatsapp: interactions?.filter((i: any) => i.channel === 'whatsapp').length || 0,
        email: interactions?.filter((i: any) => i.channel === 'email').length || 0
      },
      leadConversion: {
        new: leads?.filter((l: any) => l.status === 'new').length || 0,
        contacted: leads?.filter((l: any) => l.status === 'contacted').length || 0,
        qualified: leads?.filter((l: any) => l.status === 'qualified').length || 0,
        converted: leads?.filter((l: any) => l.status === 'converted').length || 0,
        lost: leads?.filter((l: any) => l.status === 'lost').length || 0
      }
    };
    
    return c.json({ analytics });
  } catch (error) {
    console.log(`Get analytics error: ${error}`);
    return c.json({ error: 'Failed to fetch analytics' }, 500);
  }
});

// Get all users (admin only)
app.get("/make-server-eddfa427/users", async (c) => {
  const user = await verifyUser(c.req.header('Authorization'));
  if (!user) return c.json({ error: 'Unauthorized' }, 401);
  
  if (user.profile?.role !== 'admin') {
    return c.json({ error: 'Only admins can view users' }, 403);
  }
  
  try {
    const users = await kv.getByPrefix('users:');
    return c.json({ users: users || [] });
  } catch (error) {
    console.log(`Get users error: ${error}`);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Helper functions for simulated AI data
function generateSimulatedTranscript(purpose: string): string {
  const transcripts = {
    'appointment': "Agent: Hello, this is calling from CRM System. I'm calling to confirm your appointment scheduled for tomorrow at 2 PM.\nCustomer: Yes, I have it marked on my calendar.\nAgent: Great! We'll see you then. Is there anything else you need?\nCustomer: No, that's all. Thank you!\nAgent: You're welcome. Have a great day!",
    'feedback': "Agent: Hi! We're calling to get your feedback on our recent service.\nCustomer: It was excellent! Very professional and timely.\nAgent: That's wonderful to hear. Is there anything we could improve?\nCustomer: Not really, everything was perfect.\nAgent: Thank you so much for your feedback!",
    'information': "Agent: Hello, I'm calling to share information about our new services.\nCustomer: I'm interested. Please tell me more.\nAgent: We've launched three new packages with enhanced features...\nCustomer: Sounds good. Can you send me the details?\nAgent: Absolutely! I'll email you right away."
  };
  
  return transcripts[purpose as keyof typeof transcripts] || transcripts['information'];
}

function generateSentiment() {
  const sentiments = ['positive', 'neutral', 'negative'];
  const overall = sentiments[Math.floor(Math.random() * sentiments.length)];
  const scores = {
    'positive': 0.7 + Math.random() * 0.3,
    'neutral': 0.4 + Math.random() * 0.2,
    'negative': 0.1 + Math.random() * 0.3
  };
  
  return {
    overall,
    score: scores[overall as keyof typeof scores],
    confidence: 0.8 + Math.random() * 0.2,
    emotions: {
      joy: overall === 'positive' ? 0.6 + Math.random() * 0.4 : Math.random() * 0.3,
      frustration: overall === 'negative' ? 0.5 + Math.random() * 0.5 : Math.random() * 0.2,
      satisfaction: overall === 'positive' ? 0.7 + Math.random() * 0.3 : Math.random() * 0.4
    }
  };
}

Deno.serve(app.fetch);
