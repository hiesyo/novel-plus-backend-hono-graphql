import { GraphQLScalarType, Kind } from "graphql";

// Custom scalar types
export const DateTimeScalar = new GraphQLScalarType({
  name: "DateTime",
  description: "A valid date time value.",
  serialize: (value: unknown) => {
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === "string") {
      return new Date(value).toISOString();
    }
    throw new Error("Value is not an instance of Date or valid date string.");
  },
  parseValue: (value: unknown) => {
    if (typeof value === "string") {
      return new Date(value);
    }
    throw new Error("Value is not a valid DateTime string.");
  },
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

export const BigIntScalar = new GraphQLScalarType({
  name: "BigInt",
  description: "A valid BigInt value.",
  serialize: (value: unknown) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    if (typeof value === "number") {
      // 安全な整数範囲内かチェック
      if (Number.isSafeInteger(value)) {
        return value.toString();
      }
      throw new Error("Number value is outside safe integer range for BigInt conversion.");
    }
    if (typeof value === "string") {
      // 文字列が有効なBigInt形式かチェック
      try {
        BigInt(value);
        return value;
      } catch {
        throw new Error("String value is not a valid BigInt format.");
      }
    }
    throw new Error("Value is not a valid BigInt type.");
  },
  parseValue: (value: unknown) => {
    if (typeof value === "string") {
      try {
        return BigInt(value);
      } catch {
        throw new Error("String value cannot be converted to BigInt.");
      }
    }
    if (typeof value === "number") {
      if (Number.isSafeInteger(value)) {
        return BigInt(value);
      }
      throw new Error("Number value is outside safe integer range for BigInt conversion.");
    }
    throw new Error("Value is not a valid BigInt string or number.");
  },
  parseLiteral: (ast) => {
    if (ast.kind === Kind.STRING) {
      try {
        return BigInt(ast.value);
      } catch {
        throw new Error("String literal cannot be converted to BigInt.");
      }
    }
    if (ast.kind === Kind.INT) {
      try {
        return BigInt(ast.value);
      } catch {
        throw new Error("Int literal cannot be converted to BigInt.");
      }
    }
    return null;
  },
});

export const scalarResolvers = {
  DateTime: DateTimeScalar,
  BigInt: BigIntScalar,
};
