import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const BASE_URL = 'https://receitasapi-b-2025.vercel.app/receitas';

function Modal({ receita, onClose, onSave }) {
  const [form, setForm] = useState(
    receita || { nome: '', tipo: 'DOCE', ingredientes: '', modoFazer: '', img: '', custoAproximado: 0 }
  );

  if (!receita && !onSave) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <h2>{receita ? 'Editar Receita' : 'Cadastrar Receita'}</h2>
          <input name="nome" placeholder="Nome" value={form.nome} onChange={handleChange} required />
          <select name="tipo" value={form.tipo} onChange={handleChange}>
            <option value="DOCE">DOCE</option>
            <option value="SALGADA">SALGADA</option>
            <option value="BEBIDA">BEBIDA</option>
          </select>
          <textarea
            name="ingredientes"
            placeholder="Ingredientes (separados por vírgula)"
            value={form.ingredientes}
            onChange={handleChange}
            required
          />
          <textarea
            name="modoFazer"
            placeholder="Modo de Fazer"
            value={form.modoFazer}
            onChange={handleChange}
            required
          />
          <input name="img" placeholder="URL da Imagem" value={form.img} onChange={handleChange} />
          <input
            name="custoAproximado"
            type="number"
            placeholder="Custo Aproximado"
            value={form.custoAproximado}
            onChange={handleChange}
            required
          />
          <button type="submit">Salvar</button>
          <button type="button" onClick={onClose}>Cancelar</button>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [receitas, setReceitas] = useState([]);
  const [modalReceita, setModalReceita] = useState(null);
  const [modalFormOpen, setModalFormOpen] = useState(false);
  const [editando, setEditando] = useState(null);

  // Buscar receitas da API
  const fetchReceitas = async () => {
    const res = await axios.get(BASE_URL);
    setReceitas(res.data);
  };

  useEffect(() => {
    fetchReceitas();
  }, []);

  const abrirModalCadastro = () => {
    setEditando(null);
    setModalFormOpen(true);
  };

  const abrirModalEditar = (receita) => {
    setEditando(receita);
    setModalFormOpen(true);
  };

  const salvarReceita = async (form) => {
    if (editando) {
      // Editar
      await axios.put(`${BASE_URL}/${editando.id}`, form);
      setReceitas(receitas.map(r => r.id === editando.id ? { ...r, ...form } : r));
    } else {
      // Cadastrar
      const res = await axios.post(BASE_URL, form);
      setReceitas([...receitas, res.data]);
    }
    setModalFormOpen(false);
  };

  const excluirReceita = async (id) => {
    await axios.delete(`${BASE_URL}/${id}`);
    setReceitas(receitas.filter(r => r.id !== id));
  };

  return (
    <>
      <header>
        <h1>Receitas</h1>
        <button onClick={abrirModalCadastro}>Cadastrar Receita</button>
      </header>
      <main className="card-container">
        {receitas.map((receita) => (
          <div className="card" key={receita.id}>
            <h2>{receita.nome}</h2>
            <h3>Ilustração:</h3>
            <img src={receita.img} alt={receita.nome} />
            <button onClick={() => setModalReceita(receita)}>Ver Receita</button>
            <button onClick={() => abrirModalEditar(receita)}>Editar</button>
            <button onClick={() => excluirReceita(receita.id)}>Excluir</button>
          </div>
        ))}
      </main>
      <footer>
        <p>Receitas da Caleffi &copy; 2025</p>
      </footer>

      <Modal receita={modalReceita} onClose={() => setModalReceita(null)} />
      {modalFormOpen && (
        <Modal receita={editando} onClose={() => setModalFormOpen(false)} onSave={salvarReceita} />
      )}
    </>
  );
}

export default App;
