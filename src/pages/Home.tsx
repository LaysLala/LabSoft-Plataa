import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Heart, Users, FileText } from 'lucide-react';

export default function Home() {
  const { session, role } = useAuthStore();

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <section className="text-center space-y-4 py-12">
        <h1 className="text-5xl font-bold text-primary">Bem-vindo ao Plataa</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Plataforma de Triagem e Apoio ao Autismo - Cuidado, informação e análise de dados para melhor qualidade de vida.
        </p>
        
        {session ? (
          <div className="flex gap-4 justify-center pt-4">
            {role === 'usuario' ? (
              <>
                <Button size="lg" asChild>
                  <Link to="/triagem">Fazer Triagem</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/meus-testes">Meus Resultados</Link>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link to="/especialista">Painel Especialista</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/especialista/testes">Ver Respostas</Link>
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-4 justify-center pt-4">
              <Button size="lg" asChild>
                <Link to="/cadastro">Criar Conta</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login-usuario">Entrar</Link>
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              ou{' '}
              <button 
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                className="text-primary hover:underline font-medium"
              >
                explore o conteúdo informativo abaixo
              </button>
            </p>
          </div>
        )}
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <Brain className="h-10 w-10 text-primary mb-2" />
            <CardTitle>O que é Autismo?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              O Transtorno do Espectro Autista (TEA) é uma condição neurológica que afeta o desenvolvimento social, comunicação e comportamento.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Heart className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Cuidados</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              O acompanhamento multidisciplinar com psicólogos, terapeutas ocupacionais e fonoaudiólogos é fundamental para o desenvolvimento.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Users className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Tratamento</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Intervenções precoces, terapias comportamentais e apoio educacional adaptado fazem diferença significativa na qualidade de vida.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <FileText className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Triagem Online</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Nossa ferramenta de triagem ajuda a identificar sinais iniciais. Não substitui diagnóstico profissional.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="bg-muted p-8 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">Links Úteis</h2>
        <ul className="space-y-2 text-muted-foreground">
          <li>• <a href="https://www.autismo.org.br" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Associação Brasileira de Autismo</a></li>
          <li>• <a href="https://www.cdc.gov/autism" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">CDC - Autism Information</a></li>
          <li>• <a href="https://www.autismspeaks.org" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Autism Speaks</a></li>
        </ul>
      </section>

      <section className="bg-yellow-50 dark:bg-yellow-950 p-6 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <p className="text-sm font-medium text-center">
          ⚠️ <strong>Aviso Importante:</strong> Esta plataforma oferece triagem inicial e não substitui avaliação clínica profissional. 
          Sempre consulte psicólogos, psiquiatras e médicos especializados para diagnóstico e tratamento adequado.
        </p>
      </section>
    </div>
  );
}
