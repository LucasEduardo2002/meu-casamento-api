import { Injectable, NotFoundException, BadRequestException, ConflictException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Guest } from './entities/guest.entity';
import { CreateUsersModuleDto } from './dto/create-users-module.dto';
import { UpdateUsersModuleDto } from './dto/update-users-module.dto';
import { ConfirmRsvpDto } from './dto/confirm-rsvp.dto';
import { NotificationsService } from '../notifications/notifications.service';

export const DEFAULT_GUESTS = [
  'João e Cláudia',
  'Carol e Jefferson',
  'Tia Cássia e família',
  'Tia Kely',
  'Tia Claudiane',
  'Tetinha e Diá',
  'Simony e Sanderilson',
  'Nilda e Josielton',
  'Glória e João',
  'Kennedy',
  'Eduarda e Djair',
  'Franciely e Judson',
  'Matheus Felinto',
  'Layana e Fabiano',
  'Diolange Maria e Wanderley',
  'Maria Beatriz e Francisquinha',
  'Jéssica e Fabrício',
  'Tio Augusto e família',
  'Tio Antônio e Rosa',
  'Tio Zeza e Tia Anita',
  'Júlio e Meiry Laine',
  'Tia Fátima',
  'Déborah e família',
  'Tia Nadja e família',
  'Sidney e Adalgiza',
  'Bruna e família',
  'Cota e Esposo',
  'Tia Francisquinha e Tio Abraão',
  'Surama e Evânio',
  'Anna Júlia e Eliabe',
  'Anny e Cláudio',
  'Juciene e Meirinho',
  'Gisele e Renan',
  'Eduarda e Jadyel',
  'Do Carmo e Geraldo',
  'Margarida Brilhante',
  'Catarina',
  'Manoel e Iraci',
  'Ceíres e Venâncio',
  'Ubaldo e família',
  'Luizinha e família',
  'Vovó Nazaré e família',
  'Cacildo e família',
  'Leonardo e família',
  'Madrinha Iaponira',
  'Vitória, Eloyse e Emily',
  'Marcosuel e família',
  'Leonardo e Lorena',
  'André e Larissa',
  'Gustavo e Letícia',
  'Ícaro e Júlia',
  'João Emanuel',
  'Carlos e Yasmin',
  'Ryckelmy e família',
  'Guilherme e Fabiana',
  'Luan e Camila',
  'Moisés',
  'Pedro e Gabriela',
  'Bruno e Sheila',
  'Tia Nilda',
  'Antônio Girorme',
  'Jaiane e José Carlos',
  'Tia Luciana',
  'Tia Graça',
  'Tio Valderi e Lourdes',
  'Tia Socorro e família',
  'Márcia e Zé',
  'Milena Araújo',
  'Tia Gorete',
  'Natália e Itamiran',
  'Moacir',
];

@Injectable()
export class UsersModuleService implements OnModuleInit {
  constructor(
    @InjectRepository(Guest)
    private guestsRepository: Repository<Guest>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async onModuleInit() {
    try {
      // Rename old entries to maintain consistency
      const oldIrene = await this.guestsRepository.findBy({ name: 'Irene Macedo' });
      for (const g of oldIrene) {
        g.name = 'Tia Nilda';
        g.firstname = 'Tia Nilda';
        await this.guestsRepository.save(g);
      }
      const oldIreneFirstname = await this.guestsRepository.findBy({ firstname: 'Irene Macedo' });
      for (const g of oldIreneFirstname) {
        g.name = 'Tia Nilda';
        g.firstname = 'Tia Nilda';
        await this.guestsRepository.save(g);
      }

      const oldJuciene = await this.guestsRepository.findBy({ name: 'Juciene' });
      for (const g of oldJuciene) {
        g.name = 'Juciene e Meirinho';
        g.firstname = 'Juciene e Meirinho';
        await this.guestsRepository.save(g);
      }
      const oldJucieneFirstname = await this.guestsRepository.findBy({ firstname: 'Juciene' });
      for (const g of oldJucieneFirstname) {
        g.name = 'Juciene e Meirinho';
        g.firstname = 'Juciene e Meirinho';
        await this.guestsRepository.save(g);
      }

      const oldSocorro = await this.guestsRepository.find({
        where: [
          { name: 'Tia Socorro e Danielle' },
          { name: 'Tia Socorro e Daniele' },
          { firstname: 'Tia Socorro e Danielle' },
          { firstname: 'Tia Socorro e Daniele' },
        ],
      });
      for (const g of oldSocorro) {
        g.name = 'Tia Socorro e família';
        g.firstname = 'Tia Socorro e família';
        g.original_name = 'Tia Socorro e família';
        await this.guestsRepository.save(g);
      }

      const oldMariaBeatriz = await this.guestsRepository.find({
        where: [
          { name: 'Maria Beatriz' },
          { firstname: 'Maria Beatriz' },
        ],
      });
      for (const g of oldMariaBeatriz) {
        g.name = 'Maria Beatriz e Francisquinha';
        g.firstname = 'Maria Beatriz e Francisquinha';
        g.original_name = 'Maria Beatriz e Francisquinha';
        await this.guestsRepository.save(g);
      }

      for (const guestName of DEFAULT_GUESTS) {
        let guest = await this.guestsRepository.findOne({
          where: [
            { name: guestName },
            { firstname: guestName },
            { original_name: guestName },
          ],
        });

        if (!guest) {
          guest = this.guestsRepository.create({
            name: guestName,
            original_name: guestName,
            firstname: guestName,
            lastname: '',
            confirmed_presence: false,
            has_absentees: false,
            guest_count: 1,
          });
          await this.guestsRepository.save(guest);
        } else {
          let changed = false;
          if (!guest.name) {
            guest.name = guestName;
            changed = true;
          }
          if (!guest.original_name) {
            guest.original_name = guestName;
            changed = true;
          }
          if (changed) {
            await this.guestsRepository.save(guest);
          }
        }
      }
      console.log('Lista de convidados padrão sincronizada com sucesso!');
    } catch (e) {
      console.warn('Erro ao sincronizar lista padrão de convidados:', e.message);
    }
  }

  async create(createUsersModuleDto: CreateUsersModuleDto) {
    const rawName =
      createUsersModuleDto.name ||
      `${createUsersModuleDto.firstname || ''} ${createUsersModuleDto.lastname || ''}`.trim();
    const name = rawName.trim();

    if (!name) {
      throw new BadRequestException('Informe o nome do convidado.');
    }

    const isConfirmed = createUsersModuleDto.confirmed_presence === true;
    const allGuests = await this.guestsRepository.find();
    const existing = allGuests.find(
      g => (g.name || g.firstname || '').trim().toLowerCase() === name.toLowerCase(),
    );

    if (existing) {
      if (!isConfirmed) {
        throw new ConflictException(`"${name}" já está na lista de convidados.`);
      }
      Object.assign(existing, createUsersModuleDto);
      existing.name = name;
      existing.firstname = name;
      existing.confirmed_at = new Date();
      return await this.guestsRepository.save(existing);
    }

    const guest = this.guestsRepository.create({
      ...createUsersModuleDto,
      name,
      original_name: name,
      firstname: name,
      lastname: createUsersModuleDto.lastname || '',
      confirmed_presence: isConfirmed,
      has_absentees: !!createUsersModuleDto.has_absentees,
      guest_count: createUsersModuleDto.guest_count ?? 1,
      confirmed_at: isConfirmed ? new Date() : null,
    });
    return await this.guestsRepository.save(guest);
  }

  async findAll() {
    return await this.guestsRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const guest = await this.guestsRepository.findOneBy({ id });
    if (!guest) {
      throw new NotFoundException(`Convidado com ID ${id} não encontrado`);
    }
    return guest;
  }

  async confirm(id: number, confirmRsvpDto: ConfirmRsvpDto) {
    const guest = await this.findOne(id);
    guest.confirmed_presence = true;
    guest.has_absentees = !!confirmRsvpDto.has_absentees;
    guest.absent_names = confirmRsvpDto.absent_names || null;
    if (confirmRsvpDto.phone !== undefined) {
      guest.phone = confirmRsvpDto.phone;
    }
    if (confirmRsvpDto.message !== undefined) {
      guest.message = confirmRsvpDto.message;
    }
    guest.confirmed_at = new Date();
    const saved = await this.guestsRepository.save(guest);

    try {
      await this.notificationsService.createRsvpNotification({
        guestId: saved.id,
        guestName: saved.name || `${saved.firstname || ''} ${saved.lastname || ''}`.trim(),
        hasAbsentees: saved.has_absentees,
        absentNames: saved.absent_names,
      });
    } catch (e) {
      console.warn('Erro ao criar notificação de RSVP:', e.message);
    }

    return saved;
  }

  async reset(id: number) {
    const guest = await this.findOne(id);
    guest.confirmed_presence = false;
    guest.has_absentees = false;
    guest.absent_names = null;
    guest.confirmed_at = null;
    const saved = await this.guestsRepository.save(guest);

    try {
      await this.notificationsService.dismissByReference('rsvp_confirmed', id);
    } catch (e) {
      console.warn('Erro ao encerrar notificação de RSVP:', e.message);
    }

    return saved;
  }

  async update(id: number, updateUsersModuleDto: UpdateUsersModuleDto) {
    const guest = await this.findOne(id);
    const { name, firstname, lastname, ...rest } = updateUsersModuleDto;

    if (name !== undefined) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        throw new BadRequestException('O nome do convidado não pode ficar vazio.');
      }
      if (!guest.original_name) {
        guest.original_name = guest.name || guest.firstname || null;
      }
      guest.name = trimmedName;
      guest.firstname = trimmedName;
      guest.lastname = '';
    } else {
      if (firstname !== undefined) {
        guest.firstname = firstname;
      }
      if (lastname !== undefined) {
        guest.lastname = lastname;
      }
    }

    Object.assign(guest, rest);
    if (updateUsersModuleDto.confirmed_presence !== undefined) {
      guest.confirmed_at = new Date();
    }
    return await this.guestsRepository.save(guest);
  }

  async remove(id: number) {
    const guest = await this.findOne(id);
    return await this.guestsRepository.remove(guest);
  }
}
