/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 确保环境变量不会暴露到客户端
  env: {
    // 只暴露公共环境变量，不暴露敏感信息
  },
}

module.exports = nextConfig
