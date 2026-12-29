import {aBuilder, aShallowBuilder, type Builder} from '../../src/builders/builder.ts';

class Point {
  x: number;

  constructor(x: number) {
    this.x = x;
  }
}

describe('A generic object builder', () => {
  interface TestingObject {
    stringProperty: string;
    numberProperty: number;
    objectProperty: object;
    arrayProperty: any[];
  };

  type TestingObjectType = TestingObject;

  it('Builds an instance of an object - interface case', () => {
    const builtObject = aBuilder<TestingObject>()
      .withStringProperty('test')
      .withNumberProperty( 1024)
      .withObjectProperty({ someProp: 'test' })
      .withArrayProperty( [1, 2, 4, 8, 16])
      .build();

    expect(builtObject).toEqual({
      stringProperty: 'test',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    } as TestingObject);
  });

  it('Builds an instance of an object - typee case', () => {
    const builtObject = aBuilder<TestingObjectType>()
      .withStringProperty('test')
      .withNumberProperty( 1024)
      .withObjectProperty({ someProp: 'test' })
      .withArrayProperty( [1, 2, 4, 8, 16])
      .build();

    expect(builtObject).toEqual({
      stringProperty: 'test',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    } as TestingObject);
  });

  it('Builds an object from a prototype', () => {
    const prototype: TestingObject = {
      stringProperty: 'original',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    };

    expect(aBuilder<TestingObject>(prototype).build()).toEqual(prototype);
  });

  it('Should use the correct property names (edge case scenario)', () => {
     type EdgeCaseObject = {
       ACapitalAtStart: string,
       thereIsAnAInside: string,
       thereIsABCinside: string
     }

     const result: EdgeCaseObject = aBuilder<EdgeCaseObject>()
         .with_ACapitalAtStart('hello')
         .withThereIsAnAInside('there')
         .withThereIsABCinside('General')
         .build();

     expect(result).toEqual({
       ACapitalAtStart: 'hello',
       thereIsAnAInside: 'there',
       thereIsABCinside: 'General',
     });

  });

  it('Changes a value of an object while keeping the prototype object not mutated', () => {
    const prototype: TestingObject = {
      stringProperty: 'original',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    };

    const newObject: TestingObject = aBuilder<TestingObject>(prototype).withStringProperty('newValue').build();

    expect(prototype).toEqual({
      stringProperty: 'original',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    });

    expect(newObject).toEqual({
      stringProperty: 'newValue',
      numberProperty: 1024,
      objectProperty: { someProp: 'test' },
      arrayProperty: [1, 2, 4, 8, 16],
    });
  });

  describe('Copying the template', () => {
    type RichObject = {
      nested: { inner: { value: number } };
      list: number[][];
      map: Map<string, { value: number }>;
      set: Set<number>;
      date: Date;
      callback: () => number;
      point: Point;
    };

    const callback: () => number = () => 42;

    function aTemplate(): RichObject {
      return {
        nested: { inner: { value: 1 } },
        list: [[1, 2], [3]],
        map: new Map([['key', { value: 1 }]]),
        set: new Set([1, 2]),
        date: new Date(1000),
        callback,
        point: new Point(1),
      };
    }

    it('Builds an object equal to the template', () => {
      const template: RichObject = aTemplate();

      expect(aBuilder<RichObject>(template).build()).toEqual(aTemplate());
    });

    it.each([
      { description: 'nested object', property: 'nested' as const },
      { description: 'array', property: 'list' as const },
      { description: 'Map', property: 'map' as const },
      { description: 'Set', property: 'set' as const },
      { description: 'Date', property: 'date' as const },
      { description: 'class instance', property: 'point' as const },
    ])('Copies a $description instead of sharing it with the template', ({ property }) => {
      const template: RichObject = aTemplate();

      const built: RichObject = aBuilder<RichObject>(template).build();

      expect(built[property]).not.toBe(template[property]);
      expect(built[property]).toEqual(template[property]);
    });

    it('Copies the values inside a Map, a nested object and an array', () => {
      const template: RichObject = aTemplate();

      const built: RichObject = aBuilder<RichObject>(template).build();

      expect(built.map.get('key')).not.toBe(template.map.get('key'));
      expect(built.nested.inner).not.toBe(template.nested.inner);
      expect(built.list[0]).not.toBe(template.list[0]);
    });

    it('Keeps a function as the same function', () => {
      const built: RichObject = aBuilder<RichObject>(aTemplate()).build();

      expect(built.callback).toBe(callback);
    });

    it('Keeps the class of a class instance', () => {
      const built: RichObject = aBuilder<RichObject>(aTemplate()).build();

      expect(built.point).toBeInstanceOf(Point);
    });

    it('Leaves the template and later builds unchanged when a built object is changed', () => {
      const template: RichObject = aTemplate();
      const builder: Builder<RichObject> = aBuilder<RichObject>(template);

      const first: RichObject = builder.build();
      first.nested.inner.value = 99;
      first.list[0]?.push(99);
      first.map.set('other', { value: 2 });
      first.set.add(99);
      first.date.setTime(0);
      first.point.x = 99;

      expect(template).toEqual(aTemplate());
      expect(builder.build()).toEqual(aTemplate());
    });

    it('Is not affected by changes to the template after the builder was created', () => {
      const template: RichObject = aTemplate();
      const builder: Builder<RichObject> = aBuilder<RichObject>(template);

      template.nested.inner.value = 99;
      template.map.set('other', { value: 2 });

      expect(builder.build()).toEqual(aTemplate());
    });
  });
});

describe('A shallow object builder', () => {
  type Dataset = {
    name: string;
    samples: number[];
  };

  it('Builds an object from the template and the values set', () => {
    const dataset: Dataset = aShallowBuilder<Dataset>({ name: 'original', samples: [1, 2] })
      .withName('changed')
      .build();

    expect(dataset).toEqual({ name: 'changed', samples: [1, 2] });
  });

  it('Shares a nested value of the template with every built object', () => {
    const samples: number[] = [1, 2];
    const builder: Builder<Dataset> = aShallowBuilder<Dataset>({ name: 'original', samples });

    expect(builder.build().samples).toBe(samples);
    expect(builder.build().samples).toBe(samples);
  });

  it('Shares a value set by a with method with the built object', () => {
    const samples: number[] = [1, 2];

    const dataset: Dataset = aShallowBuilder<Dataset>().withName('new').withSamples(samples).build();

    expect(dataset.samples).toBe(samples);
  });

  it('Leaves the template and later builds unchanged when a property of a built object is replaced', () => {
    const template: Dataset = { name: 'original', samples: [1, 2] };
    const builder: Builder<Dataset> = aShallowBuilder<Dataset>(template);

    const firstDataset: Dataset = builder.build();
    firstDataset.name = 'replaced';

    expect(template.name).toBe('original');
    expect(builder.build().name).toBe('original');
  });

  it('Leaves the template unchanged when a with method sets a property', () => {
    const template: Dataset = { name: 'original', samples: [1, 2] };

    aShallowBuilder<Dataset>(template).withName('changed');

    expect(template.name).toBe('original');
  });

  it('Is not affected when a property of the template is replaced after the builder was created', () => {
    const template: Dataset = { name: 'original', samples: [1, 2] };
    const builder: Builder<Dataset> = aShallowBuilder<Dataset>(template);

    template.name = 'replaced';

    expect(builder.build().name).toBe('original');
  });
});
