declare module "node:fs" {
  const value: any;
  export default value;
}

declare module "node:path" {
  const value: any;
  export default value;
}

declare const process: {
  argv: string[];
  cwd(): string;
  exit(code?: number): never;
};
