/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 确保环境变量不会暴露到客户端
  env: {
    // 只暴露公共环境变量，不暴露敏感信息
  },
  // TypeScript 和 ESLint 配置
  typescript: {
    // 在构建时忽略类型错误（如果需要）
    ignoreBuildErrors: false,
  },
  eslint: {
    // 在构建时忽略 ESLint 错误（如果需要）
    ignoreDuringBuilds: false,
  },
}

module.exports = nextConfig
