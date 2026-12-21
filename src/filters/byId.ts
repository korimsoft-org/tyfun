import type {ObjectWithId} from '../custom-types/index.ts';
import type {Predicate} from '../custom-types/index.ts';

export function byId<T>(id: T): Predicate<ObjectWithId<T>> {
  return (item: ObjectWithId<T>) => id === item?.id;
}
