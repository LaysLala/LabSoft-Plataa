import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';

export default function Cadastro() {
  const [tipoUsuario, setTipoUsuario] = useState<'usuario' | 'especialista'>('usuario');
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = { login, email, senha };
      
      if (tipoUsuario === 'usuario') {
        await authAPI.registerUsuario(data);
      } else {
        await authAPI.registerEspecialista(data);
      }

      toast({
        title: 'Cadastro realizado!',
        description: 'Você já pode fazer login.',
      });

      navigate(tipoUsuario === 'usuario' ? '/login-usuario' : '/login-especialista');
    } catch (error: any) {
      toast({
        title: 'Erro ao cadastrar',
        description: error.response?.data?.detail || 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Criar Conta</CardTitle>
          <CardDescription>Cadastre-se para acessar a plataforma</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Quero me cadastrar como:</Label>
              <RadioGroup value={tipoUsuario} onValueChange={(v) => setTipoUsuario(v as any)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="usuario" id="usuario" />
                  <Label htmlFor="usuario">Usuário</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="especialista" id="especialista" />
                  <Label htmlFor="especialista">Especialista</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login">Login</Label>
              <Input
                id="login"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
                minLength={3}
                maxLength={50}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar'}
            </Button>

            <p className="text-sm text-center text-muted-foreground">
              Já tem conta?{' '}
              <Link to="/login-usuario" className="text-primary hover:underline">
                Fazer login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
