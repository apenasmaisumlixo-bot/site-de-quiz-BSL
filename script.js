// Simple browser implementation of the BLS/DEA minigame.
// This script defines all questions, answers and navigation logic,
// then drives a basic interactive quiz in the browser.

(function () {
  // --- Funções utilitárias ---
  function shuffleAnswers(answers) {
    const copy = answers.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateRandomScenario() {
    return {
      victimResponsive: Math.random() < 0.5, // 50% chance victim is conscious
      hasSecondRescuer: Math.random() < 0.5,
      hasDefibrillator: Math.random() < 0.5,
      samuArrivalTime: Math.random() < 0.5 ? 0 : 1,
      victimRecovery: Math.random() < 0.3,
    };
  }

  // --- Definições das perguntas ---
  const QUESTION_I_1 = {
    id: 'I_1',
    route: 'ROTA I',
    text: 'Você vê uma pessoa caindo repentinamente no chão. Qual deve ser sua primeira ação?',
    answers: [
      {
        id: 'I_1_A',
        text: "Olhar rapidamente ao redor, avaliando se há riscos (trânsito, fios elétricos, objetos caindo) e verbalizar: 'Avaliando a segurança da cena. A cena é segura para mim, para a vítima e para os presentes'",
        isCorrect: true,
        explanation: 'CORRETO! O socorrista não pode se tornar uma segunda vítima. A segurança da cena é o primeiro passo em todos os protocolos de emergência.',
        nextRoute: 'ROTA I-A',
      },
      {
        id: 'I_1_B',
        text: 'Correr diretamente até a vítima sem olhar para o ambiente.',
        isCorrect: false,
        explanation: 'INCORRETO! Ignorar a segurança expõe você a perigos e é considerado falha crítica. O atendimento não deve prosseguir dessa forma.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'I_1_C',
        text: 'Gritar pedindo ajuda e pedir um DEA antes de avaliar a cena.',
        isCorrect: false,
        explanation: 'INCORRETO! Chamar ajuda é importante, mas deve ocorrer somente depois de garantir que a cena é segura para você e para a vítima.',
        nextRoute: 'ROTA I',
      },
    ],
  };

  const QUESTION_I_A_2 = {
    id: 'I_A_2',
    route: 'ROTA I-A',
    text: 'Como verificar se a vítima está consciente?',
    answers: [
      {
        id: 'I_A_2_A',
        text: "Ajoelhar-se ao lado da vítima, tocar vigorosamente nos ombros e perguntar em voz alta: 'Senhor! Senhor, você está bem?'",
        isCorrect: true,
        explanation: 'CORRETO! O toque e o chamado determinam a responsividade e devem ser claros e incisivos.',
        nextRoute: 'ROTA II-A',
      },
      {
        id: 'I_A_2_B',
        text: 'Checar o pulso carotídeo sem falar nada.',
        isCorrect: false,
        explanation: 'INCORRETO! Antes de avaliar pulso ou respiração, é necessário verificar se a vítima responde ao estímulo. A verbalização também é importante.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'I_A_2_C',
        text: 'Iniciar compressões torácicas imediatamente.',
        isCorrect: false,
        explanation: 'INCORRETO! Iniciar RCP sem confirmar a ausência de resposta pode causar lesões e desperdício de esforços se a vítima estiver consciente.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_II_A1 = {
    id: 'II_A1',
    route: 'ROTA II-A1',
    text: 'A vítima responde e parece estar bem. O que você deve fazer?',
    answers: [
      {
        id: 'II_A1_A',
        text: 'Permanecer com a vítima, perguntar sobre sintomas e, se necessário, ligar para 192. Monitorar até a chegada do socorro.',
        isCorrect: true,
        explanation: 'CORRETO! Mesmo que a pessoa pareça bem, é prudente monitorar e acionar o SAMU se houver sintomas como tontura ou mal-estar.',
        nextRoute: 'GAME_OVER_SUCCESS',
      },
      {
        id: 'II_A1_B',
        text: 'Ir embora, pois ela acordou e está bem.',
        isCorrect: false,
        explanation: 'INCORRETO! Deixar a vítima sozinha é perigoso; ela pode desmaiar novamente. Permaneça com ela e monitore.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'II_A1_C',
        text: 'Colocar imediatamente a vítima em Posição Lateral de Segurança.',
        isCorrect: false,
        explanation: 'INCORRETO! A PLS é indicada apenas para vítimas inconscientes que respiram normalmente. Pessoas conscientes devem permanecer confortáveis.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_II_A2 = {
    id: 'II_A2',
    route: 'ROTA II-A2',
    text: 'A vítima não responde. O que você deve fazer imediatamente?',
    answers: [
      {
        id: 'II_A2_A',
        text: "Apontar para uma pessoa específica e pedir: 'Você, ligue para 192 (SAMU), informe uma vítima inconsciente e traga um DEA!'",
        isCorrect: true,
        explanation: 'CORRETO! Acionar o sistema de emergência e solicitar o DEA são elos fundamentais da cadeia de sobrevivência.',
        nextRoute: 'ROTA III-A',
      },
      {
        id: 'II_A2_B',
        text: 'Iniciar compressões torácicas sem chamar ajuda.',
        isCorrect: false,
        explanation: 'INCORRETO! A RCP deve ser iniciada rapidamente, mas a ligação para o SAMU e o pedido de DEA não podem ser ignorados.',
        nextRoute: 'ROTA III-B',
      },
      {
        id: 'II_A2_C',
        text: "Pedir para 'alguém' ligar para o 192, sem apontar ninguém.",
        isCorrect: false,
        explanation: 'INCORRETO! O pedido genérico pode causar difusão de responsabilidade. Apontar alguém evita que a ligação não seja feita.',
        nextRoute: 'ROTA III-C',
      },
    ],
  };

  const QUESTION_III_A_REMINDER = {
    id: 'III_A_REMINDER',
    route: 'ROTA III-A',
    text: 'Você acionou corretamente o SAMU e pediu o DEA. Agora deve proceder com a verificação da respiração. Qual é o próximo passo?',
    answers: [
      {
        id: 'III_A_REMINDER_A',
        text: 'Posicionar-se ao lado da vítima e verificar a respiração por no máximo 10 segundos (ver, ouvir e sentir).',
        isCorrect: true,
        explanation: 'CORRETO! Após chamar ajuda, o próximo passo é checar rapidamente a respiração para decidir se inicia a RCP.',
        nextRoute: 'ROTA IV',
      },
    ],
  };

  const QUESTION_III_B_FIX = {
    id: 'III_B_FIX',
    route: 'ROTA III-B',
    text: 'Você iniciou compressões sem acionar o SAMU nem pedir o DEA. O que deve fazer agora?',
    answers: [
      {
        id: 'III_B_FIX_A',
        text: 'Parar brevemente, acionar o SAMU (192) e pedir um DEA antes de continuar a RCP.',
        isCorrect: true,
        explanation: 'CORRETO! Chamar o serviço de emergência e solicitar o DEA precocemente aumenta as chances de sobrevivência.',
        nextRoute: 'ROTA III-A',
      },
      {
        id: 'III_B_FIX_B',
        text: 'Continuar as compressões sem chamar ajuda.',
        isCorrect: false,
        explanation: 'INCORRETO! Ignorar o acionamento do SAMU e o pedido de DEA compromete a cadeia de sobrevivência.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'III_B_FIX_C',
        text: 'Esperar que outra pessoa chame, enquanto você continua as compressões.',
        isCorrect: false,
        explanation: 'INCORRETO! A difusão de responsabilidade pode fazer com que ninguém ligue. Aponte alguém e faça o pedido você mesmo.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_III_C_REMINDER = {
    id: 'III_C_REMINDER',
    route: 'ROTA III-C',
    text: 'Você pediu de forma genérica que alguém ligasse para o 192. Felizmente, um bystander atendeu. Agora você deve verificar a respiração. O que fazer?',
    answers: [
      {
        id: 'III_C_REMINDER_A',
        text: 'Posicionar-se ao lado da vítima e verificar a respiração por no máximo 10 segundos.',
        isCorrect: true,
        explanation: 'CORRETO! Mesmo com um pedido genérico, alguém atendeu. Agora verifique a respiração para decidir sobre a RCP.',
        nextRoute: 'ROTA IV',
      },
    ],
  };

  const QUESTION_IV_4 = {
    id: 'IV_4',
    route: 'ROTA IV',
    text: 'Com a ajuda a caminho, qual é o próximo passo?',
    answers: [
      {
        id: 'IV_4_A',
        text: 'Posicionar-se ao lado da vítima, expor o tórax e checar a respiração por no máximo 10 segundos usando ver-ouvir-sentir.',
        isCorrect: true,
        explanation: 'CORRETO! Avaliar a respiração por no máximo 10 segundos garante rapidez na decisão de iniciar a RCP.',
        nextRoute: 'ROTA IV-A',
      },
      {
        id: 'IV_4_B',
        text: 'Checar a respiração por 20 segundos para ter certeza.',
        isCorrect: false,
        explanation: 'INCORRETO! Avaliar por mais de 10 segundos atrasa o início da RCP e reduz a chance de sobrevivência.',
        nextRoute: 'ROTA IV-B',
      },
      {
        id: 'IV_4_C',
        text: 'Iniciar compressões torácicas sem checar a respiração.',
        isCorrect: false,
        explanation: 'INCORRETO! É necessário confirmar a ausência de respiração antes de iniciar as compressões.',
        nextRoute: 'ROTA IV-C',
      },
      {
        id: 'IV_4_D',
        text: 'Procurar o pulso radial em vez de checar a respiração.',
        isCorrect: false,
        explanation: 'INCORRETO! Palpar o pulso não faz parte do protocolo para leigos e atrasa a avaliação da respiração.',
        nextRoute: 'ROTA IV-D',
      },
    ],
  };

  const QUESTION_IV_B_FIX = {
    id: 'IV_B_FIX',
    route: 'ROTA IV-B',
    text: 'Você checou a respiração por mais de 10 segundos. Isso atrasa a RCP. O que deve fazer agora?',
    answers: [
      {
        id: 'IV_B_FIX_A',
        text: 'Refazer a verificação respiratória em no máximo 10 segundos (contar 1001 a 1010).',
        isCorrect: true,
        explanation: 'CORRETO! A avaliação prolongada compromete a perfusão; refaça a verificação rapidamente para tomar a decisão correta.',
        nextRoute: 'ROTA IV-A',
      },
      {
        id: 'IV_B_FIX_B',
        text: 'Ignorar a verificação e continuar o atendimento.',
        isCorrect: false,
        explanation: 'INCORRETO! Você precisa avaliar a respiração corretamente antes de prosseguir.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_IV_C_FIX = {
    id: 'IV_C_FIX',
    route: 'ROTA IV-C',
    text: 'Você iniciou compressões sem verificar a respiração. O que deve fazer agora?',
    answers: [
      {
        id: 'IV_C_FIX_A',
        text: 'Interromper brevemente as compressões e verificar a respiração por até 10 segundos.',
        isCorrect: true,
        explanation: 'CORRETO! Verificar a respiração é essencial para diferenciar parada respiratória de inconsciência.',
        nextRoute: 'ROTA IV-A',
      },
      {
        id: 'IV_C_FIX_B',
        text: 'Continuar as compressões sem verificar a respiração.',
        isCorrect: false,
        explanation: 'INCORRETO! Avaliar a respiração é obrigatório antes de prosseguir.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_IV_D_FIX = {
    id: 'IV_D_FIX',
    route: 'ROTA IV-D',
    text: 'Você procurou o pulso radial em vez de checar a respiração. O que deve fazer agora?',
    answers: [
      {
        id: 'IV_D_FIX_A',
        text: 'Focar na verificação da respiração por até 10 segundos com a técnica ver-ouvir-sentir.',
        isCorrect: true,
        explanation: 'CORRETO! Palpar o pulso é uma manobra avançada; a avaliação de respiração é a prioridade para socorristas leigos.',
        nextRoute: 'ROTA IV-A',
      },
      {
        id: 'IV_D_FIX_B',
        text: 'Continuar procurando o pulso.',
        isCorrect: false,
        explanation: 'INCORRETO! A palpação do pulso não deve atrasar a decisão de iniciar a RCP.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_PLS_5 = {
    id: 'PLS_5',
    route: 'ROTA PLS',
    text: 'A vítima está inconsciente, mas respira normalmente. Como colocá-la em Posição Lateral de Segurança (PLS)?',
    answers: [
      {
        id: 'PLS_5_A',
        text: 'Alinhar o braço mais próximo em 90°, colocar o dorso da mão oposta no rosto, flexionar a perna oposta, puxar joelho e ombro rolando em bloco, ajustar a perna para estabilizar e inclinar levemente a cabeça para trás.',
        isCorrect: true,
        explanation: 'CORRETO! Essa sequência protege as vias aéreas e evita broncoaspiração.',
        nextRoute: 'GAME_OVER_SUCCESS',
      },
      {
        id: 'PLS_5_B',
        text: 'Sentar a vítima e apoiá-la contra uma parede.',
        isCorrect: false,
        explanation: 'INCORRETO! Vítimas inconscientes não devem ser deixadas sentadas; há risco de queda e obstrução das vias aéreas.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'PLS_5_C',
        text: 'Deixar a vítima deitada de costas até o SAMU chegar.',
        isCorrect: false,
        explanation: 'INCORRETO! Deixar a vítima em decúbito dorsal aumenta o risco de vômito e broncoaspiração.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_V_6 = {
    id: 'V_6',
    route: 'ROTA V-A',
    text: 'Qual é a técnica correta para as compressões torácicas em um adulto?',
    answers: [
      {
        id: 'V_6_A',
        text: 'Posicionar a base da palma de uma mão no terço inferior do esterno, entrelaçar os dedos da outra mão, braços retos a 90°, usar o peso do corpo para fazer 30 compressões fortes e rápidas a 100–120/min, com profundidade de 5–6 cm, permitindo retorno completo do tórax.',
        isCorrect: true,
        explanation: 'CORRETO! Essa é a técnica de RCP de alta qualidade. Contar em voz alta ajuda a manter o ritmo.',
        nextRoute: 'ROTA V-A1',
      },
      {
        id: 'V_6_B',
        text: 'Realizar 15 compressões lentas (~60/min) com braços flexionados, pressionando apenas com as mãos.',
        isCorrect: false,
        explanation: 'INCORRETO! Compressões lentas e superficiais não geram débito cardíaco suficiente.',
        nextRoute: 'ROTA V-B',
      },
      {
        id: 'V_6_C',
        text: 'Pressionar apenas com os dedos no centro do tórax sem contar.',
        isCorrect: false,
        explanation: 'INCORRETO! O uso correto é com a base da palma; pressionar com os dedos é ineficaz e pode causar fraturas.',
        nextRoute: 'ROTA V-B',
      },
    ],
  };

  const QUESTION_V_B_FIX = {
    id: 'V_B_FIX',
    route: 'ROTA V-B',
    text: 'Você está realizando compressões de baixa qualidade. O que deve fazer?',
    answers: [
      {
        id: 'V_B_FIX_A',
        text: 'Ajustar a técnica: posicionar a base da palma no terço inferior do esterno, braços retos e compressões a 100–120/min com profundidade de 5–6 cm.',
        isCorrect: true,
        explanation: 'CORRETO! Ajustar a técnica garante compressões eficazes e melhora a perfusão.',
        nextRoute: 'ROTA V-A',
      },
      {
        id: 'V_B_FIX_B',
        text: 'Continuar com a mesma técnica, pois qualquer compressão é melhor que nada.',
        isCorrect: false,
        explanation: 'INCORRETO! Compressões inadequadas podem não gerar perfusão suficiente. Corrija a técnica.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_V_A1_NEXT_STEP = {
    id: 'V_A1_NEXT',
    route: 'ROTA V-A1',
    text: 'Você completou 30 compressões e 2 ventilações. O que deve fazer agora?',
    answers: [
      {
        id: 'V_A1_NEXT_A',
        text: 'Repetir ciclos de 30 compressões e 2 ventilações, minimizando interrupções, até chegada do DEA ou do SAMU.',
        isCorrect: true,
        explanation: 'CORRETO! A RCP deve continuar ininterruptamente até a desfibrilação ou até que a vítima recupere a circulação ou chegue o SAMU.',
        nextRoute: 'ROTA V-A1-CONTINUE',
      },
      {
        id: 'V_A1_NEXT_B',
        text: 'Parar a RCP e checar o pulso da vítima após cada ciclo.',
        isCorrect: false,
        explanation: 'INCORRETO! Não se deve checar o pulso após cada ciclo; retarde a RCP apenas para análises do DEA ou para ventilações.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'V_A1_NEXT_C',
        text: 'Dar 5 ventilações extras antes de continuar as compressões.',
        isCorrect: false,
        explanation: 'INCORRETO! Ventilar em excesso aumenta a pressão intratorácica e reduz o retorno venoso.',
        nextRoute: 'ROTA V-A2',
      },
    ],
  };

  const QUESTION_V_A2_FIX = {
    id: 'V_A2_FIX',
    route: 'ROTA V-A2',
    text: 'Você está hiperventilando a vítima. O que deve fazer?',
    answers: [
      {
        id: 'V_A2_FIX_A',
        text: 'Reduzir as ventilações para 2 insuflações de 1 segundo cada, usando máscara de bolso e vedando bem.',
        isCorrect: true,
        explanation: 'CORRETO! Ventilações controladas evitam hiperventilação e melhoram a eficácia da RCP.',
        nextRoute: 'ROTA V-A1-CONTINUE',
      },
      {
        id: 'V_A2_FIX_B',
        text: 'Continuar fazendo várias ventilações profundas para compensar a falta de ar.',
        isCorrect: false,
        explanation: 'INCORRETO! Hiperventilação é prejudicial e deve ser evitada.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_V_A3_FIX = {
    id: 'V_A3_FIX',
    route: 'ROTA V-A3',
    text: 'Em alguns contextos, a RCP somente com compressões pode ser utilizada. Como socorrista treinado, qual técnica deve utilizar?',
    answers: [
      {
        id: 'V_A3_FIX_A',
        text: 'Realizar RCP completa (30 compressões e 2 ventilações) com qualidade.',
        isCorrect: true,
        explanation: 'CORRETO! Para socorristas treinados, o protocolo padrão é 30:2. Utilize RCP somente com compressões apenas se não houver máscara de barreira ou habilidade para ventilar.',
        nextRoute: 'ROTA V-A1-CONTINUE',
      },
      {
        id: 'V_A3_FIX_B',
        text: 'Fazer apenas compressões até a chegada do SAMU, pois ventilações são desnecessárias.',
        isCorrect: false,
        explanation: 'INCORRETO! Ventilações são parte essencial do protocolo para socorristas treinados.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_DEA_A_8 = {
    id: 'DEA_A_8',
    route: 'ROTA DEA-A',
    text: 'Ao receber o DEA, o que você deve fazer?',
    answers: [
      {
        id: 'DEA_A_8_A',
        text: 'Ligar o DEA imediatamente, expor e secar o tórax se necessário, aplicar as pás conforme o pictograma (uma no canto superior direito do tórax e outra na linha axilar esquerda), conectar o cabo e continuar as compressões até o aparelho orientar parar.',
        isCorrect: true,
        explanation: 'CORRETO! A desfibrilação precoce, com interrupções mínimas nas compressões, aumenta as chances de sucesso.',
        nextRoute: 'ROTA DEA-A1',
      },
      {
        id: 'DEA_A_8_B',
        text: 'Parar as compressões assim que o DEA chegar e observar a instalação das pás.',
        isCorrect: false,
        explanation: 'INCORRETO! As compressões devem continuar enquanto o DEA é preparado; interrompa apenas quando o dispositivo solicitar.',
        nextRoute: 'ROTA DEA-B',
      },
      {
        id: 'DEA_A_8_C',
        text: 'Colocar as pás sobre as roupas da vítima para ganhar tempo.',
        isCorrect: false,
        explanation: 'INCORRETO! É necessário expor e secar o tórax; as pás não aderem sobre a roupa e o choque não será eficaz.',
        nextRoute: 'ROTA DEA-B',
      },
    ],
  };

  const QUESTION_DEA_B_FIX = {
    id: 'DEA_B_FIX',
    route: 'ROTA DEA-B',
    text: 'Você utilizou o DEA de forma inadequada. O que deve fazer para corrigir?',
    answers: [
      {
        id: 'DEA_B_FIX_A',
        text: 'Retomar imediatamente as compressões e seguir as instruções corretas para instalação do DEA (expor e secar o tórax, posicionar as pás corretamente).',
        isCorrect: true,
        explanation: 'CORRETO! As compressões não devem ser interrompidas antes do pedido do DEA, e a instalação deve seguir o pictograma.',
        nextRoute: 'ROTA DEA-A',
      },
      {
        id: 'DEA_B_FIX_B',
        text: 'Continuar como estava, pois a análise não será influenciada pelas compressões.',
        isCorrect: false,
        explanation: 'INCORRETO! O uso inadequado do DEA compromete a análise e o choque. Corrija imediatamente.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'DEA_B_FIX_C',
        text: 'Desligar o DEA e prosseguir apenas com RCP.',
        isCorrect: false,
        explanation: 'INCORRETO! Nunca desligue o DEA; continue a RCP e siga as orientações do aparelho.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_DEA_A1_9 = {
    id: 'DEA_A1_9',
    route: 'ROTA DEA-A1',
    text: 'O DEA indica "Choque recomendado. Carregando". Qual é a conduta correta?',
    answers: [
      {
        id: 'DEA_A1_9_A',
        text: "Verbalizar 'Choque recomendado, todos afastados!', garantir que ninguém toque na vítima, apertar o botão quando solicitado e retomar imediatamente as compressões após o choque.",
        isCorrect: true,
        explanation: 'CORRETO! Garantir segurança e retomar compressões imediatamente após o choque são passos críticos.',
        nextRoute: 'ROTA DEA-A1-POST-SHOCK',
      },
      {
        id: 'DEA_A1_9_B',
        text: 'Aguardar alguns segundos antes de retomar as compressões para dar tempo da vítima se recuperar.',
        isCorrect: false,
        explanation: 'INCORRETO! Não deve haver atraso; retomar as compressões imediatamente mantém a perfusão.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'DEA_A1_9_C',
        text: 'Desligar o DEA e verificar o pulso da vítima.',
        isCorrect: false,
        explanation: 'INCORRETO! Nunca desligue o DEA e nunca verifique o pulso imediatamente após o choque.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  const QUESTION_RETORNO_CONSCIENCIA = {
    id: 'RETORNO_CONSCIENCIA',
    route: 'ROTA Retorno',
    text: 'Durante a RCP, a vítima de repente abre os olhos, começa a se mover e respira normalmente. O que você deve fazer?',
    answers: [
      {
        id: 'RETORNO_CONSCIENCIA_A',
        text: 'Interromper a RCP, verificar a responsividade e respiração, verbalizar o retorno da consciência, colocar em Posição Lateral de Segurança e manter o DEA conectado para monitoramento.',
        isCorrect: true,
        explanation: 'CORRETO! Após recuperação da circulação, interrompa a RCP, coloque em PLS e mantenha o monitoramento, pois há risco de nova parada.',
        nextRoute: 'GAME_OVER_SUCCESS',
      },
      {
        id: 'RETORNO_CONSCIENCIA_B',
        text: 'Continuar a RCP normalmente, pois a vítima ainda pode estar inconsciente.',
        isCorrect: false,
        explanation: 'INCORRETO! Se a vítima está respondendo e respirando, a RCP deve ser interrompida para evitar lesões.',
        nextRoute: 'GAME_OVER_ERROR',
      },
      {
        id: 'RETORNO_CONSCIENCIA_C',
        text: 'Desligar o DEA e deixar a vítima sozinha para descansar.',
        isCorrect: false,
        explanation: 'INCORRETO! O DEA não deve ser desligado e a vítima não deve ser deixada sozinha; monitore até a chegada do SAMU.',
        nextRoute: 'GAME_OVER_ERROR',
      },
    ],
  };

  // --- Navegação entre perguntas ---
  function getNextQuestion(route, scenario) {
    switch (route) {
      case 'ROTA I':
        return QUESTION_I_1;
      case 'ROTA I-A':
        return QUESTION_I_A_2;
      case 'ROTA II-A':
        // Decide se vítima está consciente ou inconsciente com base no cenário
        return scenario.victimResponsive ? QUESTION_II_A1 : QUESTION_II_A2;
      case 'ROTA II-A1':
        return QUESTION_II_A1;
      case 'ROTA II-A2':
        return QUESTION_II_A2;
      case 'ROTA III-A':
        return QUESTION_III_A_REMINDER;
      case 'ROTA III-B':
        return QUESTION_III_B_FIX;
      case 'ROTA III-C':
        return QUESTION_III_C_REMINDER;
      case 'ROTA IV':
        return QUESTION_IV_4;
      case 'ROTA IV-A':
        // Escolha aleatória entre PLS e início de RCP
        if (Math.random() < 0.5) {
          return QUESTION_PLS_5;
        }
        return QUESTION_V_6;
      case 'ROTA IV-B':
        return QUESTION_IV_B_FIX;
      case 'ROTA IV-C':
        return QUESTION_IV_C_FIX;
      case 'ROTA IV-D':
        return QUESTION_IV_D_FIX;
      case 'ROTA V-A':
        return QUESTION_V_6;
      case 'ROTA V-B':
        return QUESTION_V_B_FIX;
      case 'ROTA V-A1':
        return QUESTION_V_A1_NEXT_STEP;
      case 'ROTA V-A1-CONTINUE':
        // Decide próximo passo após ciclos de RCP
        // Se a vítima recuperar, retornar
        if (scenario.victimRecovery) {
          return QUESTION_RETORNO_CONSCIENCIA;
        }
        // Se houver DEA, ir para instalação
        if (scenario.hasDefibrillator) {
          return QUESTION_DEA_A_8;
        }
        // Caso contrário, SAMU chega e jogo termina
        return null;
      case 'ROTA V-A2':
        return QUESTION_V_A2_FIX;
      case 'ROTA V-A3':
        return QUESTION_V_A3_FIX;
      case 'ROTA DEA-A':
        return QUESTION_DEA_A_8;
      case 'ROTA DEA-B':
        return QUESTION_DEA_B_FIX;
      case 'ROTA DEA-A1':
        return QUESTION_DEA_A1_9;
      case 'ROTA DEA-A1-POST-SHOCK':
        // Se vítima recuperar após o choque
        if (scenario.victimRecovery) {
          return QUESTION_RETORNO_CONSCIENCIA;
        }
        // Se ainda houver DEA, continuar RCP
        if (scenario.hasDefibrillator) {
          return QUESTION_V_A1_NEXT_STEP;
        }
        // Sem DEA, jogo termina
        return null;
      case 'ROTA Retorno':
        return QUESTION_RETORNO_CONSCIENCIA;
      default:
        return null;
    }
  }

  // --- Lógica do jogo ---
  const questionDiv = document.getElementById('question');
  const answersDiv = document.getElementById('answers');
  const explanationDiv = document.getElementById('explanation');
  const nextBtn = document.getElementById('next-btn');
  const resultDiv = document.getElementById('result');

  let scenario = null;
  let currentQuestion = null;
  let nextRoute = null;

  function startGame() {
    scenario = generateRandomScenario();
    currentQuestion = getNextQuestion('ROTA I', scenario);
    resultDiv.textContent = '';
    showQuestion();
  }

  function showQuestion() {
    if (!currentQuestion) {
      // Finaliza jogo (SAMU chegou ou saiu da rota)
      endGame(true);
      return;
    }
    questionDiv.textContent = currentQuestion.text;
    answersDiv.innerHTML = '';
    explanationDiv.style.display = 'none';
    nextBtn.style.display = 'none';

    const shuffled = shuffleAnswers(currentQuestion.answers);
    shuffled.forEach((answer) => {
      const btn = document.createElement('button');
      btn.className = 'answer';
      btn.textContent = answer.text;
      btn.addEventListener('click', () => selectAnswer(answer, btn));
      answersDiv.appendChild(btn);
    });
  }

  function selectAnswer(answer, button) {
    // Desativar todos os botões
    const buttons = answersDiv.querySelectorAll('.answer');
    buttons.forEach((btn) => {
      btn.disabled = true;
      btn.classList.add('disabled');
    });
    // Marcar estilo
    if (answer.isCorrect) {
      button.classList.add('correct');
      explanationDiv.className = 'correct';
    } else {
      button.classList.add('incorrect');
      explanationDiv.className = 'incorrect';
    }
    // Mostrar explicação
    explanationDiv.textContent = answer.explanation;
    explanationDiv.style.display = 'block';
    // Armazenar próxima rota
    nextRoute = answer.nextRoute;
    // Exibir botão de próxima pergunta
    nextBtn.style.display = 'block';
  }

  function handleNext() {
    if (!nextRoute) {
      return;
    }
    // Verificar se fim de jogo
    if (nextRoute === 'GAME_OVER_SUCCESS' || nextRoute === 'GAME_OVER_ERROR') {
      endGame(nextRoute === 'GAME_OVER_SUCCESS');
      return;
    }
    // Obter próxima pergunta
    currentQuestion = getNextQuestion(nextRoute, scenario);
    // Se não houver, finalizar
    if (!currentQuestion) {
      endGame(true);
    } else {
      showQuestion();
    }
  }

  function endGame(success) {
    questionDiv.textContent = '';
    answersDiv.innerHTML = '';
    explanationDiv.style.display = 'none';
    nextBtn.style.display = 'none';
    resultDiv.textContent = success
      ? 'Cenário concluído com sucesso! Parabéns!'
      : 'Você cometeu um erro crítico. Tente novamente!';
    // Mostrar um botão para reiniciar
    const restart = document.createElement('button');
    restart.textContent = 'Reiniciar Jogo';
    restart.style.marginTop = '1rem';
    restart.style.padding = '0.75rem 1rem';
    restart.style.background = '#0ea5e9';
    restart.style.color = '#ffffff';
    restart.style.border = 'none';
    restart.style.borderRadius = '4px';
    restart.style.cursor = 'pointer';
    restart.addEventListener('click', () => {
      restart.remove();
      startGame();
    });
    resultDiv.appendChild(document.createElement('br'));
    resultDiv.appendChild(restart);
  }

  nextBtn.addEventListener('click', handleNext);

  // Iniciar o jogo ao carregar
  startGame();
})();