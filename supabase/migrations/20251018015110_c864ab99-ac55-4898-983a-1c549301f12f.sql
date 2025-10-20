-- Criar tabela de perfis de usuários
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  login TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('usuario', 'especialista')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Criar tabela de testes
CREATE TABLE IF NOT EXISTS public.testes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_login TEXT NOT NULL,
  usuario_email TEXT NOT NULL,
  respostas_json JSONB NOT NULL,
  total_sim INTEGER NOT NULL,
  resultado TEXT NOT NULL CHECK (resultado IN ('recomendado_acompanhamento', 'sem_recomendacoes')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.testes ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para testes
CREATE POLICY "Usuários veem apenas seus próprios testes"
  ON public.testes FOR SELECT
  USING (
    usuario_email = (SELECT email FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Usuários podem inserir seus próprios testes"
  ON public.testes FOR INSERT
  WITH CHECK (
    usuario_email = (SELECT email FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Especialistas podem ver todos os testes"
  ON public.testes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() AND role = 'especialista'
    )
  );

-- Criar tabela de uploads
CREATE TABLE IF NOT EXISTS public.uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  uploader_login TEXT NOT NULL,
  uploader_role TEXT NOT NULL,
  rows_count INTEGER NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Habilitar RLS
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para uploads
CREATE POLICY "Usuários veem seus próprios uploads"
  ON public.uploads FOR SELECT
  USING (
    uploader_login = (SELECT login FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Usuários podem inserir uploads"
  ON public.uploads FOR INSERT
  WITH CHECK (
    uploader_login = (SELECT login FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Especialistas podem ver todos os uploads"
  ON public.uploads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() AND role = 'especialista'
    )
  );

-- Trigger para criar perfil automaticamente ao criar usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, login, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'login', SPLIT_PART(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'usuario')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Criar índices para melhor performance
CREATE INDEX idx_testes_usuario_email ON public.testes(usuario_email);
CREATE INDEX idx_testes_created_at ON public.testes(created_at DESC);
CREATE INDEX idx_uploads_uploader_login ON public.uploads(uploader_login);
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);