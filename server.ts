import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory "database" for the demo
  const contracts = [
    {
      id: '1',
      clientId: 'client1',
      projectName: 'Residencial Aurora',
      unit: 'Apto 402',
      status: 'Aprovado',
      progress: 25,
      steps: [
        { label: 'Solicitação', date: '2026-01-10', completed: true },
        { label: 'Análise de Crédito', date: '2026-01-15', completed: true },
        { label: 'Assinatura', date: '2026-02-01', completed: true },
        { label: 'Obras Iniciadas', date: '2026-03-01', completed: true },
        { label: 'Estrutura', date: '', completed: false },
        { label: 'Acabamento', date: '', completed: false },
        { label: 'Entrega das Chaves', date: '', completed: false },
      ]
    },
    {
      id: '2',
      clientId: 'client2',
      projectName: 'Edifício Horizonte',
      unit: 'Sala 10',
      status: 'Pendente',
      progress: 10,
      steps: [
        { label: 'Solicitação', date: '2026-03-20', completed: true },
        { label: 'Análise de Crédito', date: '', completed: false },
        { label: 'Assinatura', date: '', completed: false },
        { label: 'Obras Iniciadas', date: '', completed: false },
        { label: 'Entrega das Chaves', date: '', completed: false },
      ]
    }
  ];

  // API Routes
  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    // Simple static auth for demo
    if (email === 'admin@construtech.com' && password === 'admin123') {
      return res.json({ id: 'admin1', name: 'Almeida (Admin)', role: 'ADMIN' });
    }
    
    if (email === 'cliente@gmail.com' && password === 'cliente123') {
      return res.json({ id: 'client1', name: 'Gustavo Cirino', role: 'CLIENT' });
    }

    res.status(401).json({ error: 'Credenciais inválidas' });
  });

  app.get('/api/contracts', (req, res) => {
    res.json(contracts);
  });

  app.get('/api/contracts/:clientId', (req, res) => {
    const userContracts = contracts.filter(c => c.clientId === req.params.clientId);
    res.json(userContracts);
  });

  app.patch('/api/contracts/:id', (req, res) => {
    const { id } = req.params;
    const { status, progress } = req.body;
    const contract = contracts.find(c => c.id === id);
    
    if (contract) {
      if (status) contract.status = status;
      if (progress !== undefined) contract.progress = progress;
      res.json(contract);
    } else {
      res.status(404).json({ error: 'Contrato não encontrado' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
