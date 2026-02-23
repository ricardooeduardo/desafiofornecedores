-- Políticas de Segurança (Row Level Security - RLS)

-- Habilitar RLS em todas as tabelas
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE representantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedor_documentos ENABLE ROW LEVEL SECURITY;

-- Como este é um desafio técnico e pode ser testado anonimamente:
-- Criar política para permitir leitura pública (anon)
CREATE POLICY "Public Read Access" ON fornecedores FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON representantes FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON produtos FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON servicos FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON fornecedor_produtos FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON fornecedor_servicos FOR SELECT USING (true);
CREATE POLICY "Public Read Access" ON fornecedor_documentos FOR SELECT USING (true);

-- Criar política para permitir inserção/edição para usuários autenticados
CREATE POLICY "Auth CRUD Access" ON fornecedores FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON representantes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON produtos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON servicos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON fornecedor_produtos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON fornecedor_servicos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth CRUD Access" ON fornecedor_documentos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Política para o Storage (Bucket 'documentos')
-- Deve ser configurado no painel do Supabase:
-- 1. Permissão de leitura para todos (public) ou autenticados.
-- 2. Permissão de upload para autenticados.
