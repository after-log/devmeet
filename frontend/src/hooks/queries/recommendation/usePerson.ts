import { useMemberData } from '../useMemberData';

export const usePerson = (id?: string) =>
  useMemberData(({ recommendations, connections }) => {
    if (!id) return;
    for (const list of [
      recommendations.people,
      connections.sent,
      connections.received,
      connections.matches,
    ]) {
      const person = list.find((p) => p.id === id);
      if (person) return person;
    }
  });
