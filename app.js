const express = require('express');
const morgan = require('morgan');
const supabaseClient = require('@supabase/supabase-js');
const bodyParser = require('body-parser');
const cors = require("cors");

const app = express();

app.use(cors());
app.use(morgan('combined'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// 🔑 Chaves do Supabase
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmaW1pcW9la3VjZmVxeXdxcHZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxNDI0OTUsImV4cCI6MjA3MzcxODQ5NX0.GIoyDvGWX80X2WoA4ntvfREMAbW6mHpNRCPbfvP7G0k";
const url = "https://zfimiqoekucfeqywqpvk.supabase.co";

const supabase = supabaseClient.createClient(url, key);

// 📌 Listar todos os produtos
app.get('/products', async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select();

    if (error) return res.status(400).json(error);

    console.log("Listando todos os produtos");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ message: "Erro interno", error: err.message });
  }
});

// 📌 Buscar produto por ID
app.get('/products/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select()
      .eq('id', req.params.id);

    if (error) return res.status(400).json(error);

    console.log("Produto encontrado:", data);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ message: "Erro interno", error: err.message });
  }
});

// 📌 Criar novo produto
app.post('/products', async (req, res) => {
  try {
    const { name, description, price } = req.body;

    // Validação simples
    if (!name || price === undefined) {
      return res.status(400).json({ error: "Campos obrigatórios: name e price" });
    }

    // Use array no insert e chame .select() para garantir retorno da linha inserida
    const payload = [{ name, description: description || null, price }];

    const { data, error } = await supabase
      .from('products')
      .insert(payload)
      .select(); // <- garante que o supabase retorne a linha criada

    // Log completo para debug
    console.log("Supabase insert result — data:", data, "error:", error);

    if (error) {
      // Mostre o erro do Supabase no console e responda ao cliente
      console.error("Supabase insert error:", error);
      return res.status(400).json({ error });
    }

    // data é geralmente um array com a(s) linhas inseridas
    return res.status(201).json({ message: "Produto criado com sucesso!", product: data[0] });
  } catch (err) {
    console.error("Erro interno na rota POST /products:", err);
    return res.status(500).json({ message: "Erro interno", error: err.message });
  }
});

// 📌 Atualizar produto por ID
app.put('/products/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .update({
        name: req.body.name,
        price: req.body.price,
      })
      .eq('id', req.params.id);

    if (error) return res.status(400).json(error);

    console.log("Produto atualizado:", req.params.id, req.body);
    return res.status(200).json({ message: "Produto atualizado com sucesso!" });
  } catch (err) {
    return res.status(500).json({ message: "Erro interno", error: err.message });
  }
});

// 📌 Deletar produto por ID
app.delete('/products/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json(error);

    console.log("Produto deletado:", req.params.id);
    return res.status(200).json({ message: "Produto deletado com sucesso!" });
  } catch (err) {
    return res.status(500).json({ message: "Erro interno", error: err.message });
  }
});

// 📌 Rotas auxiliares
app.get('/', (req, res) => {
  return res.send("Hello I am working my friend Supabase <3");
});

app.get('*', (req, res) => {
  return res.send("Hello again I am working my friend to the moon and behind <3");
});

// 🚀 Start
app.listen(3000, () => {
  console.log(`> Ready on http://localhost:3000`);
});
