'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Order = {
  id: string;
  customer_name: string;
  items: { name: string; qty: number; note?: string }[];
  status: string;
  created_at: string;
};

export default function KitchenBoard() {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (data) setOrders(data);
  };

  useEffect(() => {
    fetchOrders();

    // 实时订阅 orders 表的插入和更新事件
    const channel = supabase
      .channel('kitchen-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const markDone = async (id: string) => {
    await supabase.from('orders').update({ status: 'done' }).eq('id', id);
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">👨‍🍳 厨房实时出单看板</h1>
        <span className="text-sm bg-emerald-600 px-3 py-1 rounded-full">● 实时监听中</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center text-slate-400 mt-24 text-lg">暂无待做菜品，休息一下吧~</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-slate-800 rounded-2xl p-5 border border-slate-700 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b border-slate-700 pb-3 mb-3">
                  <span className="text-lg font-bold text-amber-400">点餐人：{order.customer_name}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex flex-col">
                      <div className="flex justify-between text-base font-medium">
                        <span>{item.name}</span>
                        <span className="text-amber-300">× {item.qty}</span>
                      </div>
                      {item.note && (
                        <span className="text-xs text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded mt-1 w-fit">
                          备注：{item.note}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => markDone(order.id)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition"
              >
                ✓ 菜品已做好
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
