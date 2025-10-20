import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { testesAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle } from 'lucide-react';

const perguntas = [
  { id: 'q1', texto: 'Você se sente incomodado(a) em locais de muito barulho?' },
  { id: 'q2', texto: 'Como você lida com interações sociais? Tende a ficar mais tímido(a) e se restringir?' },
  { id: 'q3', texto: 'Você é sensível ao toque ou contato físico?' },
  { id: 'q4', texto: 'Você prefere rotinas muito previsíveis e fica desconfortável com mudanças inesperadas?' },
  { id: 'q5', texto: 'Você tende a se concentrar intensamente em interesses específicos por longos períodos?' },
  { id: 'q6', texto: 'Você percebe dificuldades em manter contato visual durante conversas?' },
  { id: 'q7', texto: 'Você tem sensibilidade aumentada a cheiros, luzes fortes ou texturas?' },
  { id: 'q8', texto: 'Você encontra dificuldades para entender ironias, piadas ou linguagem figurada?' },
];

export default function Triagem() {
  const [respostas, setRespostas] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleResposta = (id: string, valor: boolean) => {
    setRespostas(prev => ({ ...prev, [id]: valor }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(respostas).length < 8) {
      toast({
        title: 'Atenção',
        description: 'Por favor, responda todas as perguntas.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await testesAPI.responderTeste(respostas);
      setResultado(response.data);
    } catch (error: any) {
      toast({
        title: 'Erro ao enviar respostas',
        description: error.response?.data?.detail || 'Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (resultado) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Resultado da Triagem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-lg font-semibold">
                Total de respostas "Sim": {resultado.total_sim}/8
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Resultado: {resultado.resultado === 'recomendado_acompanhamento' ? 'Recomendado Acompanhamento' : 'Sem Recomendações'}
              </p>
            </div>

            <div className={`p-6 rounded-lg border ${
              resultado.resultado === 'recomendado_acompanhamento' 
                ? 'bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800' 
                : 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
            }`}>
              <p className="whitespace-pre-line">{resultado.mensagem}</p>
            </div>

            <div className="flex gap-4">
              <Button onClick={() => navigate('/meus-testes')}>Ver Meus Resultados</Button>
              <Button variant="outline" onClick={() => navigate('/dashboards')}>Ver Dashboards</Button>
              <Button variant="outline" onClick={() => window.location.reload()}>Nova Triagem</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Triagem de Autismo</CardTitle>
          <CardDescription>
            Responda as 8 perguntas abaixo com Sim ou Não. Esta triagem ajuda a identificar sinais iniciais.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800 mb-6 flex gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm">
              <strong>Aviso:</strong> Esta é uma triagem inicial e não substitui avaliação clínica profissional.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {perguntas.map((pergunta, index) => (
              <Card key={pergunta.id}>
                <CardHeader>
                  <Label className="text-base font-medium">
                    {index + 1}. {pergunta.texto}
                  </Label>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    value={respostas[pergunta.id]?.toString()}
                    onValueChange={(v) => handleResposta(pergunta.id, v === 'true')}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="true" id={`${pergunta.id}-sim`} />
                      <Label htmlFor={`${pergunta.id}-sim`}>Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="false" id={`${pergunta.id}-nao`} />
                      <Label htmlFor={`${pergunta.id}-nao`}>Não</Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>
            ))}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar Respostas'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
