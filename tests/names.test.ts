import { expect, test } from 'vitest';
import { kinOf } from '../src/stage/bestiary.js';

test('a wolf spider stands as a spider, though its picture is the one of a wolf', () => {
  for (const name of ['Giant Wolf Spider', 'Wolf-spider 2', 'Aranha-lobo gigante']) expect([name, kinOf('wolf-head', name, [0, 0, 0])?.who.creature]).toEqual([name, 'spider']);
  // A wolf is a wolf as before.
  expect(kinOf('wolf-head', 'Dire Wolf', [0, 0, 0])?.who.creature).toBe('wolf');
});

test('a guardian is the creature of its picture; a guard with that picture is a person', () => {
  expect(kinOf('snake-tongue', 'Guardian Naga', [0, 0, 0])?.who.creature).toBe('guardian-naga');
  for (const name of ['Image of the serpent', 'Pilgrimage serpent', 'Serpent Strider']) expect([name, kinOf('snake-tongue', name, [0, 0, 0])?.who.creature]).toEqual([name, 'cobra']);
  for (const name of ['Town Guard', 'Snake priestess', 'Guards of the temple', 'Archmage', 'Bodyguard', 'Vanguard', 'Outrider']) expect([name, kinOf('snake-tongue', name, [0, 0, 0])]).toEqual([name, null]);
});

const bodyOf = (slug: string, name: string) => kinOf(slug, name, [0, 0, 0])?.who.creature ?? null;

test('who serves or hunts a monster, or only has its name, is a person', () => {
  const people: Record<string, string[]> = {
    'vampire-dracula': ['Vampire Hunter Anna', 'Vampire thrall 2', 'Vampire’s servant', 'Servo do vampiro', 'Caçador de vampiros'],
    'skull-staff': ["Lich's apprentice"],
    'medusa-head': ["Medusa's victim"],
    giant: ["Stone giant's slave"],
    'eagle-head': ['Captain Hawk', 'Red Hawk', 'Raven Queen', 'Eagle scout'],
  };
  expect(Object.entries(people).flatMap(([slug, names]) => names.filter((name) => bodyOf(slug, name)))).toEqual([]);
  // A spawn is a monster of its own, and a bird keeps its body with a number, a letter or a size.
  expect([bodyOf('vampire-dracula', "Vampire's spawn"), bodyOf('eagle-head', 'Eagle 3'), bodyOf('eagle-head', 'Hawk B'), bodyOf('eagle-head', 'Águia pequena'), bodyOf('shark-jaws', 'Tubarão caçador')]).toEqual(['vampire', 'eagle', 'hawk', 'eagle', 'hunter-shark']);
});

test('a monster named in the Portuguese plural has its body', () => {
  const many = [['giant', 'Gigantes de Pedra', 'stone-giant'], ['devil-mask', 'Diabos de gelo', 'ice-devil'], ['golem-head', 'Golens de ferro', 'iron-golem'], ['shark-jaws', 'Tubarões gigantes', 'giant-shark'], ['wizard-face', 'Bruxas verdes', 'green-hag']] as const;
  expect(many.map(([slug, name]) => bodyOf(slug, name))).toEqual(many.map(([, , body]) => body));
});
