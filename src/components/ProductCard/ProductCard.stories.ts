import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProductCard } from './ProductCard'

const meta = {
  title: 'Components/ProductCard',
  component: ProductCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ProductCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    name: '프리미엄 노트북',
    price: 1299000,
    imageUrl: 'https://picsum.photos/seed/laptop/400/300',
    description: '고성능 프로세서와 대용량 메모리를 탑재한 프리미엄 노트북입니다.',
  },
}

export const WithoutDescription: Story = {
  args: {
    name: '무선 이어폰',
    price: 199000,
    imageUrl: 'https://picsum.photos/seed/earbuds/400/300',
  },
}

export const LongTitle: Story = {
  args: {
    name: '아주 긴 상품명이 들어갔을 때 어떻게 표시되는지 확인하는 테스트용 상품',
    price: 59000,
    imageUrl: 'https://picsum.photos/seed/product/400/300',
    description: '긴 제목 테스트',
  },
}

export const ExpensiveProduct: Story = {
  args: {
    name: '프리미엄 스마트워치',
    price: 12500000,
    imageUrl: 'https://picsum.photos/seed/watch/400/300',
    description: '고급 소재와 최신 기술이 적용된 스마트워치',
  },
}
