import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Gift } from './entities/gift.entity';
import { CreateGiftDto } from './dto/create-gift.dto';
import { ClaimGiftDto } from './dto/claim-gift.dto';
import { NotificationsService } from '../notifications/notifications.service';

const GIFT_LIMITS: Record<string, number | 'unlimited'> = {
  'Jogo de Panelas de Cerâmica': 'unlimited',
  'Aspirador de Pó Vertical 220v': 1,
  'Sanduicheira 220v': 2,
  'Airfryer 220v': 2,
  'Liquidificador 220v': 2,
  'Faqueiro Inox 24 peças': 2,
  'Faqueiro Inox': 2,
  'Conjunto de Taças': 2,
  'Ventilador de Coluna': 3,
  'Conjunto de Copos': 3,
  'Conjunto de Potes para Mantimentos': 3,
  'Boleira de Vidro': 'unlimited',
  'Kit Talheres Sobremesa Classic 36 Peças': 3,
  'Conjunto de Talheres de Sobremesa': 3,
  'Jogo de Lençol de Algodão Queen': 3,
  'Edredom Queen Cobre-Leito': 3,
  'Kit de Travesseiros Confort': 3,
  'Protetor de Colchão Impermeável queen': 'unlimited',
  'Protetor de Colchão Impermeável': 'unlimited',
  'Jogo de Toalhas de Banho': 3,
  'Toalhas de Mesa e Jogo Americano': 2,
  'Panela de Pressão Cerâmica': 'unlimited',
  'Panela de pressão elétrica': 'unlimited',
  'Jogo Com 6 Taças De Sobremesa Diamante': 2,
  'Kit Jarra de Vidro e Copos De Vidro': 2,
  'Frigideira Cerâmica Antiaderente': 'unlimited',
  'Kit 2 Mantas Para Sofá': 2,
  'Operação Lua de Mel': 'unlimited',
  'operação lua de mel': 'unlimited',
};

function isUnlimited(name: string): boolean {
  const norm = name.trim().toLowerCase();
  for (const [key, val] of Object.entries(GIFT_LIMITS)) {
    if (key.trim().toLowerCase() === norm && val === 'unlimited') {
      return true;
    }
  }
  return false;
}

function getLimit(name: string): number {
  const norm = name.trim().toLowerCase();
  for (const [key, val] of Object.entries(GIFT_LIMITS)) {
    if (key.trim().toLowerCase() === norm) {
      return val === 'unlimited' ? 1 : val;
    }
  }
  return 1;
}

@Injectable()
export class GiftsService implements OnModuleInit {
  constructor(
    @InjectRepository(Gift)
    private giftsRepository: Repository<Gift>,
    private readonly notificationsService: NotificationsService,
  ) { }

  async onModuleInit() {
    // Rename old items to keep consistency without duplicating
    try {
      const renames = [
        { old: 'Airfryer (Fritadeira Elétrica Premium)', new: 'Airfryer 220v' },
        { old: 'Airfryer', new: 'Airfryer 220v' },
        { old: 'Forno Micro-ondas Espelhado', new: 'Micro-ondas 220v' },
        { old: 'Gela-água ou Bebedouro', new: 'Gelagua ou Bebedouro' },
        { old: 'Secador de Louça', new: 'Escorredor de louça' },
        { old: 'Liquidificador ou Processador de Alimentos', new: 'Liquidificador 220v' },
        { old: 'Liquidificador', new: 'Liquidificador 220v' },
        { old: 'Sanduicheira', new: 'Sanduicheira 220v' },
        { old: 'Jogo de Assadeiras e Travessas', new: 'Jogo Assadeiras 3 Peças Antiaderente' },
        { old: 'Conjunto de Talheres de Sobremesa', new: 'Kit Talheres Sobremesa Classic 36 Peças' },
        { old: 'Faqueiro Inox', new: 'Faqueiro Inox 24 peças' },
        { old: 'Lixeira de Inox (Cozinha/Banheiro)', new: 'Lixeira de Inox 12L com pedal' },
        { old: 'Lixeira de Inox 12Lcom pedal', new: 'Lixeira de Inox 12L com pedal' },
        { old: 'Protetor de Colchão Impermeável', new: 'Protetor de Colchão Impermeável queen' },
        { old: 'Sapateira Organizadora', new: 'Mesa de cabeceira' },
        { old: 'operação lua de mel', new: 'Operação Lua de Mel' },
        { old: 'Fruteira de Mesa', new: 'Fruteira de Chão' }
      ];
      for (const rename of renames) {
        const oldGifts = await this.giftsRepository.findBy({ name: rename.old });
        for (const oldGift of oldGifts) {
          oldGift.name = rename.new;
          if (rename.old === 'Sapateira Organizadora' || rename.old === 'operação lua de mel') {
            oldGift.price_customized = false;
          }
          await this.giftsRepository.save(oldGift);
        }
      }
    } catch (e) {
      console.warn('Erro ao aplicar renomeações de semente:', e.message);
    }

    const defaultGifts: CreateGiftDto[] = [
      {
        name: 'Jogo de Panelas de Cerâmica',
        description: 'Jogo de panelas com revestimento cerâmico.',
        price: 504.00,
        image_url: '/Lista-presentes/panelas-ceramica.jpg',
      },
      {
        name: 'Aparelho de Jantar Completo',
        description: 'Conjunto de pratos para refeições.',
        price: 367.50,
        image_url: '/Lista-presentes/aparelho-de-jantar.webp',
      },
      {
        name: 'Airfryer 220v',
        description: 'Fritadeira elétrica para preparar alimentos com rapidez.',
        price: 420.00,
        image_url: '/Lista-presentes/air-frayer.webp',
      },
      {
        name: 'Liquidificador 220v',
        description: 'Para preparar sucos, vitaminas e receitas.',
        price: 140.00,
        image_url: '/Lista-presentes/liquidificador.webp',
      },
      {
        name: 'Conjunto de Taças',
        description: 'Taças de vidro para brindar momentos especiais.',
        price: 157.50,
        image_url: '/Lista-presentes/jogo_de_tacas.webp',
      },
      {
        name: 'Faqueiro Inox 24 peças',
        description: 'Conjunto de talheres em aço inox.',
        price: 84.00,
        image_url: '/Lista-presentes/talheres.jpg',
      },
      {
        name: 'Batedeira Planetária',
        description: 'Batedeira para auxiliar no preparo de receitas.',
        price: 367.50,
        image_url: '/Lista-presentes/batedeira.webp',
      },
      {
        name: 'Micro-ondas 220v',
        description: 'Micro-ondas para aquecer as refeições.',
        price: 609.00,
        image_url: '/Lista-presentes/microondas.png',
      },
      {
        name: 'Sanduicheira 220v',
        description: 'Sanduicheira para fazer lanches.',
        price: 84.00,
        image_url: '/Lista-presentes/sanduicheira.png',
      },
      {
        name: 'Gelagua ou Bebedouro',
        description: 'Gelagua para termos água gelada sempre à disposição.',
        price: 600.00,
        image_url: '/Lista-presentes/gelagua.png',
      },
      {
        name: 'Ventilador de Coluna',
        description: 'Ventilador para os dias quentes.',
        price: 250.00,
        image_url: '/Lista-presentes/ventilador.png',
      },
      {
        name: 'Conjunto de Copos',
        description: 'Copos de vidro para uso diário.',
        price: 84.00,
        image_url: '/Lista-presentes/conjunto_copos.png',
      },
      {
        name: 'Jogo Assadeiras 3 Peças Antiaderente',
        description: '',
        price: 160.00,
        image_url: '/Lista-presentes/assadeira.png',
      },
      {
        name: 'Conjunto de Potes para Mantimentos',
        description: 'Conjunto de potes organizadores.',
        price: 126.00,
        image_url: '/Lista-presentes/potes_mantimento.png',
      },
      {
        name: 'Kit para Churrasco',
        description: 'Faca, garfo e pegador para churrasco.',
        price: 168.00,
        image_url: '/Lista-presentes/kit_churrasco.png',
      },
      {
        name: 'Escorredor de louça',
        description: 'Escorredor de louças para a cozinha.',
        price: 130.00,
        image_url: '/Lista-presentes/escorredor_louca.png',
      },
      {
        name: 'Boleira de Vidro',
        description: 'Boleira com tampa de vidro.',
        price: 94.50,
        image_url: '/Lista-presentes/boleira_vidro.png',
      },
      {
        name: 'Kit Talheres Sobremesa Classic 36 Peças',
        description: 'Talheres pequenos para servir sobremesas.',
        price: 116.00,
        image_url: '/Lista-presentes/talheres_sobremesa.png',
      },
      {
        name: 'Jogo de Lençol de Algodão Queen',
        description: 'Jogo de lençol queen de algodão.',
        price: 200.00,
        image_url: '/Lista-presentes/lencol_queen.png',
      },
      {
        name: 'Edredom Queen Cobre-Leito',
        description: 'Edredom queen confortável.',
        price: 250.00,
        image_url: '/Lista-presentes/edredom_queen.png',
      },
      {
        name: 'Kit de Travesseiros Confort',
        description: 'Travesseiros para o quarto.',
        price: 126.00,
        image_url: '/Lista-presentes/travesseiros.png',
      },
      {
        name: 'Protetor de Colchão Impermeável queen',
        description: 'Protetor impermeável para colchão queen.',
        price: 115.50,
        image_url: '/Lista-presentes/protetor_colchao.png',
      },
      {
        name: 'Jogo de Toalhas de Banho',
        description: 'Jogo de toalhas de banho.',
        price: 189.00,
        image_url: '/Lista-presentes/toalhas_banho.png',
      },
      {
        name: 'Toalhas de Mesa e Jogo Americano',
        description: 'Toalha de mesa e jogo americano.',
        price: 126.00,
        image_url: '/Lista-presentes/toalhas_mesa.png',
      },
      {
        name: 'Lixeira de Inox 12L com pedal',
        description: 'Lixeira de inox com pedal.',
        price: 130.00,
        image_url: 'https://plus.unsplash.com/premium_photo-1664189121552-f6d1dbf2a45c?q=80&w=300&auto=format&fit=crop',
      },
      {
        name: 'Porta-sabonete Líquido e Porta-escovas',
        description: 'Porta-sabonete líquido e porta-escovas para banheiro.',
        price: 78.75,
        image_url: 'https://plus.unsplash.com/premium_photo-1679064286720-9f28c0f012d8?q=80&w=300&auto=format&fit=crop',
      },
      {
        name: 'Tábua de Passar Roupa',
        description: 'Tábua de passar roupa.',
        price: 136.50,
        image_url: 'https://images.unsplash.com/photo-1540544093-b0880061e1a5?q=80&w=300&auto=format&fit=crop',
      },
      {
        name: 'Fruteira de Chão',
        description: 'Fruteira de chão com 3 cestos para organizar frutas e legumes na cozinha.',
        price: 80.00,
        image_url: '/Lista-presentes/fruteira_chao.jpg',
      },
      {
        name: 'Mesa de Centro de Sala',
        description: 'Mesa de centro para sala.',
        price: 262.50,
        image_url: 'https://images.unsplash.com/photo-1724582586580-8b52c02e99dd?q=80&w=300&auto=format&fit=crop',
      },
      {
        name: 'Mesa de cabeceira',
        description: 'Mesa de cabeceira para o quarto.',
        price: 300.00,
        image_url: '/Lista-presentes/mesa_cabeceira.jpg',
      },
      {
        name: 'Panela de Pressão Cerâmica',
        description: 'Panela de pressão com revestimento cerâmico, segura e eficiente.',
        price: 230.00,
        image_url: '/Lista-presentes/panela_pressao_ceramica.png',
      },
      {
        name: 'Panela de pressão elétrica',
        description: 'Panela de pressão elétrica multifuncional para facilitar o dia a dia.',
        price: 399.00,
        image_url: '/Lista-presentes/panela_pressao_eletrica.png',
      },
      {
        name: 'Kit 6 Jogo Americano Redondo Sousplat Supla Mesa Posta',
        description: 'Conjunto com 6 sousplats redondos para uma mesa posta elegante.',
        price: 63.00,
        image_url: '/Lista-presentes/jogo_americano_sousplat.png',
      },
      {
        name: 'Jogo Com 6 Taças De Sobremesa Diamante',
        description: 'Conjunto com 6 taças de vidro estilo diamante para sobremesa.',
        price: 70.00,
        image_url: '/Lista-presentes/tacas_sobremesa_diamante.png',
      },
      {
        name: 'Luminária De Mesa Abajur',
        description: 'Luminária de mesa/abajur com design moderno para quarto ou escritório.',
        price: 73.50,
        image_url: '/Lista-presentes/luminaria_mesa_abajur.png',
      },
      {
        name: 'Mop Giratório Esfregão Cesto Inox',
        description: 'Mop giratório com esfregão e cesto em aço inox para limpeza prática.',
        price: 130.00,
        image_url: '/Lista-presentes/mop_giratorio_inox.png',
      },
      {
        name: 'Kit Jarra de Vidro e Copos De Vidro',
        description: 'Jogo com jarra e copos de vidro trabalhados para servir bebidas.',
        price: 136.50,
        image_url: '/Lista-presentes/kit_jarra_copos_vidro.png',
      },
      {
        name: 'Kit 2 Mantas Para Sofá',
        description: 'Conjunto com 2 mantas aconchegantes e decorativas para sofá.',
        price: 80.00,
        image_url: '/Lista-presentes/kit_mantas_sofa.png',
      },
      {
        name: 'Kit 10 Potes Vidro Hermético',
        description: 'Conjunto de 10 potes de vidro com tampa hermética para conservar alimentos.',
        price: 105.00,
        image_url: '/Lista-presentes/kit_potes_hermetico.png',
      },
      {
        name: 'Espelho 90x40cm Corpo Inteiro',
        description: 'Espelho retangular grande para corpo inteiro com moldura discreta.',
        price: 105.00,
        image_url: '/Lista-presentes/espelho_corpo_inteiro.png',
      },
      {
        name: 'Frigideira Cerâmica Antiaderente',
        description: 'Frigideira com revestimento cerâmico antiaderente para grelhar com facilidade.',
        price: 100.00,
        image_url: '/Lista-presentes/frigideira_ceramica.png',
      },
      {
        name: 'Relógio De Parede 30cm Grande',
        description: 'Relógio de parede moderno e silencioso de 30cm para decoração da casa.',
        price: 63.00,
        image_url: '/Lista-presentes/relogio_parede.png',
      },
      {
        name: 'Tapete para Sala 2 x 2,5',
        description: 'Tapete para sala elegante e confortável no tamanho 2,00m x 2,50m.',
        price: 180.00,
        image_url: '/Lista-presentes/tapete_sala.png',
      },
      {
        name: 'Kit Bowls Tigelas de Inox com Tampa Plástica, 3 Unidades',
        description: 'Conjunto com 3 tigelas de aço inox com tampas plásticas para conservar alimentos.',
        price: 105.00,
        image_url: '/Lista-presentes/kit_bowls_inox.png',
      },
      {
        name: 'Pipoqueira 220V',
        description: 'Pipoqueira elétrica 220V para fazer pipoca crocante e saudável sem óleo.',
        price: 157.50,
        image_url: '/Lista-presentes/pipoqueira_eletrica.png',
      },
      {
        name: 'Multiprocessador 220v',
        description: 'Multiprocessador potente de alimentos 220V para triturar, fatiar e ralar.',
        price: 315.00,
        image_url: '/Lista-presentes/multiprocessador.png',
      },
      {
        name: 'Ferro De Passar Roupa A Seco',
        description: 'Ferro de passar a seco clássico e eficiente.',
        price: 147.00,
        image_url: '/Lista-presentes/ferro_seco.png',
      },
      {
        name: 'Aspirador de Pó Vertical 220v',
        description: 'Aspirador 2 em 1 de 1450W com filtro HEPA.',
        price: 199.50,
        image_url: '/Lista-presentes/aspirador-vertical.png',
      },
      {
        name: 'Operação Lua de Mel',
        description: 'Ajude os noivos a curtirem a lua de mel com qualquer valor ou cotas.',
        price: 100.00,
        image_url: '/Lista-presentes/operacao_lua_de_mel.png',
      },
      {
        name: 'Operação Lua de Mel',
        description: 'Ajude os noivos a curtirem a lua de mel com qualquer valor ou cotas.',
        price: 150.00,
        image_url: '/Lista-presentes/operacao_lua_de_mel_praia.jpg',
      },
      {
        name: 'Operação Lua de Mel',
        description: 'Ajude os noivos a curtirem a lua de mel com qualquer valor ou cotas.',
        price: 200.00,
        image_url: '/Lista-presentes/operacao_lua_de_mel_pordosol.jpg',
      },
      {
        name: 'Operação Lua de Mel',
        description: 'Ajude os noivos a curtirem a lua de mel com qualquer valor ou cotas.',
        price: 300.00,
        image_url: '/Lista-presentes/operacao_lua_de_mel_noite.jpg',
      }
    ];

    // Delete removed items if they exist
    try {
      const itemsToDelete = [
        'Lixeira Grande para Cozinha',
        'Conjunto de Panos de Prato',
        'Manta Decorativa para Sofá',
        'Aspirador de Pó Vertical',
        'Panela de Pressão Elétrica',
        'Kit 6 Jogo Americano Redondo (Sousplat)',
        'Jogo com 6 Taças de Sobremesa Diamante',
        'Luminária de Mesa (Abajur)',
        'Mop Giratório com Cesto Inox',
        'Kit 3 Formas para Bolo e Torta Antiaderente',
        'Kit 3 Formas Para Bolo Torta Antiaderente',
        'Kit Jarra e Copos de Vidro',
        'Kit 2 Mantas para Sofá',
        'Kit de Mantas para Sofá (2 unidades)',
        'Kit 10 Potes de Vidro Herméticos',
        'Espelho 90x40cm (Corpo Inteiro)',
        'Garrafa Térmica de Café',
        'garrafa térmica de café',
        'Garrafa Térmica',
        'Kit de Utensílios de Silicone',
        'Utensílios de Silicone',
        'utensílios de silicone',
        'Tábua de Corte de Bambu',
        'Tábua de Carne',
        'tábua de carne',
        'Tábua de Corte',
        'Porta Temperos Giratório 360°',
        'Porta Temperos Giratório 360',
        'Organizador Giratório de Temperos 360°',
        'Organizador Giratório de Temperos'
      ];
      for (const itemName of itemsToDelete) {
        const toDeleteList = await this.giftsRepository.findBy({ name: itemName });
        if (toDeleteList && toDeleteList.length > 0) {
          await this.giftsRepository.remove(toDeleteList);
        }
      }

      // Normalized safety check to remove any variations of the removed items
      const allGifts = await this.giftsRepository.find();
      for (const g of allGifts) {
        const norm = (g.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
        const isGarrafa = norm.includes('garrafa') && norm.includes('termica');
        const isSilicone = norm.includes('silicone');
        const isTabuaCarne = norm.includes('tabua') && (norm.includes('carne') || norm.includes('corte') || norm.includes('bambu'));
        const isFormas = norm.includes('formas') && (norm.includes('bolo') || norm.includes('torta'));
        const isPortaTemperos = norm.includes('tempero') || norm.includes('organizador giratorio');
        if (isGarrafa || isSilicone || isTabuaCarne || isFormas || isPortaTemperos) {
          await this.giftsRepository.remove(g);
        }
      }
    } catch (e) {
      console.warn('Erro ao tentar remover itens excluídos:', e.message);
    }

    // Merge duplicates to the new schema:
    try {
      const allAvailable = await this.giftsRepository.findBy({ status: 'available' });
      const grouped: Record<string, Gift[]> = {};
      for (const gift of allAvailable) {
        const groupKey = `${gift.name}__${gift.image_url || ''}`;
        if (!grouped[groupKey]) {
          grouped[groupKey] = [];
        }
        grouped[groupKey].push(gift);
      }

      for (const items of Object.values(grouped)) {
        if (items.length > 1) {
          const keep = items[0];
          keep.available_quantity = isUnlimited(keep.name) ? -1 : items.length;
          await this.giftsRepository.save(keep);

          for (let i = 1; i < items.length; i++) {
            await this.giftsRepository.remove(items[i]);
          }
        }
      }
    } catch (e) {
      console.warn('Erro ao migrar duplicados:', e.message);
    }

    const nameCounts: Record<string, number> = {};
    for (const giftDto of defaultGifts) {
      nameCounts[giftDto.name] = (nameCounts[giftDto.name] || 0) + 1;
    }

    for (const giftDto of defaultGifts) {
      const isMultiVariant = nameCounts[giftDto.name] > 1;
      let existingAvailable = isMultiVariant
        ? await this.giftsRepository.findOneBy({
            name: giftDto.name,
            image_url: giftDto.image_url,
            status: 'available',
          })
        : await this.giftsRepository.findOneBy({ name: giftDto.name, status: 'available' });

      if (!existingAvailable) {
        const qty = isUnlimited(giftDto.name) ? -1 : 0;
        existingAvailable = this.giftsRepository.create({
          ...giftDto,
          available_quantity: qty,
          status: 'available',
        });
        await this.giftsRepository.save(existingAvailable);
      } else {
        existingAvailable.description = giftDto.description || '';
        if (!existingAvailable.price_customized) {
          existingAvailable.price = giftDto.price;
        }
        existingAvailable.image_url = giftDto.image_url || '';
        if (giftDto.name === 'Operação Lua de Mel') {
          existingAvailable.available_quantity = -1;
        } else if (existingAvailable.available_quantity === undefined || existingAvailable.available_quantity === null) {
          existingAvailable.available_quantity = isUnlimited(giftDto.name) ? -1 : getLimit(giftDto.name);
        }
        await this.giftsRepository.save(existingAvailable);
      }
    }
    console.log('Carga de presentes semeada/verificada com sucesso!');
  }

  async findAll(): Promise<Gift[]> {
    const gifts = await this.giftsRepository.find({
      order: { price: 'ASC' },
    });
    return gifts.filter(g => {
      const norm = (g.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const isGarrafa = norm.includes('garrafa') && norm.includes('termica');
      const isSilicone = norm.includes('silicone');
      const isTabuaCarne = norm.includes('tabua') && (norm.includes('carne') || norm.includes('corte') || norm.includes('bambu'));
      const isFormas = norm.includes('formas') && (norm.includes('bolo') || norm.includes('torta'));
      const isPortaTemperos = norm.includes('tempero') || norm.includes('organizador giratorio');
      return !isGarrafa && !isSilicone && !isTabuaCarne && !isFormas && !isPortaTemperos;
    });
  }

  async create(createGiftDto: CreateGiftDto): Promise<Gift> {
    const gift = this.giftsRepository.create(createGiftDto);
    return await this.giftsRepository.save(gift);
  }

  async claim(id: number, claimGiftDto: ClaimGiftDto): Promise<Gift> {
    const gift = await this.giftsRepository.findOneBy({ id });
    if (!gift) {
      throw new NotFoundException(`Presente com ID ${id} não encontrado`);
    }

    if (gift.status !== 'available') {
      throw new BadRequestException(`Presente já reservado ou confirmado`);
    }

    if (gift.available_quantity === 0) {
      throw new BadRequestException(`Presente esgotado ou indisponível`);
    }

    // Create a new claimed record to represent the guest's reservation
    const claimedGift = this.giftsRepository.create({
      name: gift.name,
      description: gift.description,
      price: gift.price,
      image_url: gift.image_url,
      status: 'claimed',
      buyer_name: claimGiftDto.buyer_name,
      buyer_phone: claimGiftDto.buyer_phone,
      payment_method: claimGiftDto.payment_method,
      claimed_at: new Date(),
      available_quantity: 0,
    });
    const savedClaim = await this.giftsRepository.save(claimedGift);

    // Decrement quantity of the available row (if not unlimited)
    if (gift.available_quantity !== -1) {
      gift.available_quantity = Math.max(0, gift.available_quantity - 1);
      await this.giftsRepository.save(gift);
    }

    try {
      await this.notificationsService.createGiftClaimNotification({
        giftId: savedClaim.id,
        buyerName: claimGiftDto.buyer_name,
        giftName: savedClaim.name,
        giftPrice: savedClaim.price,
        paymentMethod: claimGiftDto.payment_method,
      });
    } catch (e) {
      console.warn('Erro ao criar notificação de presente:', e.message);
    }

    return savedClaim;
  }

  async createCustomContribution(payload: {
    buyer_name: string;
    buyer_phone: string;
    amount: number;
  }): Promise<Gift> {
    const buyerName = (payload.buyer_name || '').trim();
    const buyerPhone = (payload.buyer_phone || '').trim();
    if (!buyerName || !buyerPhone) {
      throw new BadRequestException('Nome e telefone são obrigatórios.');
    }
    if (typeof payload.amount !== 'number' || isNaN(payload.amount) || payload.amount < 1) {
      throw new BadRequestException('O valor mínimo de contribuição é R$ 1,00.');
    }

    const roundedAmount = Math.round(payload.amount * 100) / 100;
    const contribution = this.giftsRepository.create({
      name: 'Contribuição Livre',
      description: 'Contribuição livre via PIX.',
      price: roundedAmount,
      image_url: '/Lista-presentes/operacao_lua_de_mel.png',
      status: 'claimed',
      buyer_name: buyerName,
      buyer_phone: buyerPhone,
      payment_method: 'pix',
      claimed_at: new Date(),
      available_quantity: 0,
      price_customized: true,
    });
    const saved = await this.giftsRepository.save(contribution);

    try {
      await this.notificationsService.createGiftClaimNotification({
        giftId: saved.id,
        buyerName,
        giftName: 'Contribuição Livre',
        giftPrice: roundedAmount,
        paymentMethod: 'pix',
      });
    } catch (e) {
      console.warn('Erro ao criar notificação de contribuição livre:', e.message);
    }

    return saved;
  }

  async confirm(id: number): Promise<Gift> {
    const gift = await this.giftsRepository.findOneBy({ id });
    if (!gift) {
      throw new NotFoundException(`Presente com ID ${id} não encontrado`);
    }

    gift.status = 'confirmed';
    return await this.giftsRepository.save(gift);
  }

  async unclaim(id: number): Promise<Gift> {
    const gift = await this.giftsRepository.findOneBy({ id });
    if (!gift) {
      throw new NotFoundException(`Presente com ID ${id} não encontrado`);
    }

    if (gift.status === 'available') {
      throw new BadRequestException(`Este presente já está disponível`);
    }

    // Delete the claimed/confirmed row
    await this.giftsRepository.remove(gift);

    try {
      await this.notificationsService.dismissByReference('gift_claimed', id);
    } catch (e) {
      console.warn('Erro ao encerrar notificação de presente:', e.message);
    }

    // Find the available row for this gift to restore stock
    const availableGift =
      (await this.giftsRepository.findOneBy({
        name: gift.name,
        image_url: gift.image_url,
        status: 'available',
      })) ||
      (await this.giftsRepository.findOneBy({ name: gift.name, status: 'available' }));
    if (availableGift) {
      if (availableGift.available_quantity !== -1) {
        availableGift.available_quantity += 1;
        await this.giftsRepository.save(availableGift);
      }
    }

    return gift;
  }

  async updateQuantity(id: number, quantity: number): Promise<Gift> {
    const gift = await this.giftsRepository.findOneBy({ id });
    if (!gift) {
      throw new NotFoundException(`Presente com ID ${id} não encontrado`);
    }
    gift.available_quantity = quantity;
    return await this.giftsRepository.save(gift);
  }

  async updatePrice(id: number, price: number): Promise<Gift> {
    if (typeof price !== 'number' || isNaN(price) || price < 0) {
      throw new BadRequestException('Informe um preço válido maior ou igual a zero.');
    }
    const gift = await this.giftsRepository.findOneBy({ id });
    if (!gift) {
      throw new NotFoundException(`Presente com ID ${id} não encontrado`);
    }
    gift.price = Math.round(price * 100) / 100;
    gift.price_customized = true;
    return await this.giftsRepository.save(gift);
  }
}

