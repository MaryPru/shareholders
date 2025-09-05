import React, {useEffect, useState} from "react";
import {Table, Alert} from "antd";
import {PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip as RechartsTooltip} from "recharts";
import './Shareholders.scss';

type Shareholder = {
    holder: string;
    share_percent: string;
};

const COLORS = ["#4DB7FE", "#FF5A5A", "#FFBE4F", "#8421D5FF", "#3ED598", "#D521214C"];

export const ShareholdersBlock: React.FC = () => {
    const [data, setData] = useState<Shareholder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isActive, setIsActive] = useState<boolean>(false);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch("http://localhost:5173/api/shareholders/SBER");
                if (!res.ok) throw new Error(`Сервер вернул ${res.status}`);

                const json = await res.json();
                const rawArray = Array.isArray(json.SBER) ? json.SBER : [];

                const uniqueMap = new Map<string, Shareholder>();

                rawArray.forEach((item: Shareholder) => {
                    if (!uniqueMap.has(item.holder)) {
                        uniqueMap.set(item.holder, item);
                    }
                });

                const shareholdersArray = Array.from(uniqueMap.values());

                console.log('shareholdersArray:', shareholdersArray);

                setData(shareholdersArray);

            } catch (e: any) {
                console.error("Ошибка загрузки:", e);
                setError("Не удалось загрузить данные акционеров. Попробуйте позже.");
                setData([]);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const columns = [
        {
            title: "Держатель акции",
            dataIndex: "holder",
            key: "holder",
        },
        {
            title: "% Доли",
            dataIndex: "share_percent",
            key: "share_percent",
            render: (value: string) => `${parseFloat(value).toFixed(2)} %`,
        },
    ];

    const chartData = Array.isArray(data)
        ? data.map((d) => ({
            name: d.holder,
            value: parseFloat(d.share_percent),
        }))
        : [];

    const today = new Date().toLocaleDateString("ru-RU");

    return (
        <div className={'wrapper'}>
            <h3 className={'title'}>Структура акционеров</h3>

            {error && (
                <Alert
                    message="Ошибка"
                    description={error}
                    type="error"
                    showIcon
                    style={{marginBottom: 16}}
                />
            )}

            <div className={'content '}>
                <div className={'table'}>
                    <Table
                        dataSource={Array.isArray(data) ? data : []}
                        columns={columns}
                        pagination={false}
                        rowKey="holder"
                        loading={loading}
                    />
                    <p className={'table__date'}>
                        Дата последнего обновления этой структуры: {today}
                    </p>
                </div>
                <div className={'chart'} onMouseLeave={() => setIsActive(false)}>
                    <ResponsiveContainer width="100%" aspect={1}>
                        <PieChart>
                            <Pie
                                data={chartData}
                                paddingAngle={0}
                                dataKey="value"
                                nameKey="name"
                                outerRadius="75%"
                                innerRadius="50%"
                                startAngle={180}
                                endAngle={540}
                                labelLine={false}
                                legendType="circle"
                                onMouseEnter={() => setIsActive(true)}
                                onMouseLeave={() => setIsActive(false)}

                            >
                                {chartData.map((_, index) => (
                                    <Cell
                                        key={index}
                                        fill={COLORS[index % COLORS.length]}
                                        fillOpacity={isActive ? 0.3 : 1}
                                        style={{
                                            transition: "all 0.3s ease",
                                        }}
                                    />
                                ))}
                            </Pie>
                            <RechartsTooltip
                                formatter={(value: number, name: string) => [`${value.toFixed(2)} %`, name]}
                            />
                            <Legend/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
