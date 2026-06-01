import CodeRunner from "@/components/CodeRunner";

const PLOT_DEMO = `import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 200)
plt.plot(x, np.sin(x), label="sin")
plt.plot(x, np.cos(x), label="cos")
plt.legend()
plt.title("Pyodide + matplotlib")
plt.show()
`;

export default function PlaygroundPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold">代码运行验证</h1>
      <p className="mb-6 text-zinc-600 dark:text-zinc-400">
        在浏览器内运行 Python（含 numpy / matplotlib）。
      </p>
      <CodeRunner initialCode={PLOT_DEMO} height={260} />
    </main>
  );
}
