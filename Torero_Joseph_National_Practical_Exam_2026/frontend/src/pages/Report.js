import React, { useState, useEffect } from 'react';
import { getCustomerPromotionsReportAPI } from '../services/api';
import { toast } from 'react-toastify';

const Report = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await getCustomerPromotionsReportAPI();
        setData(res.data);
      } catch {
        toast.error('Failed to load report');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  const grouped = data.reduce((acc, row) => {
    const key = row.CustomerID;
    if (!acc[key]) {
      acc[key] = {
        customer: {
          id: row.CustomerID,
          name: `${row.FirstName} ${row.LastName}`,
          email: row.CustomerEmail,
          phone: row.Phone,
          interest: row.InterestedVehicleType || 'Any',
        },
        vehicles: [],
      };
    }
    if (row.VehicleID) {
      const vKey = row.VehicleID;
      if (!acc[key].vehicles.find((v) => v.id === vKey)) {
        acc[key].vehicles.push({
          id: vKey,
          name: `${row.Make} ${row.Model} (${row.Year})`,
          price: row.Price,
          promotions: [],
        });
      }
      const vehicle = acc[key].vehicles.find((v) => v.id === vKey);
      if (row.PromotionID && !vehicle.promotions.find((p) => p.id === row.PromotionID)) {
        vehicle.promotions.push({
          id: row.PromotionID,
          title: row.PromotionTitle,
          discount: row.DiscountPercent,
          start: row.StartDate?.split('T')[0],
          end: row.EndDate?.split('T')[0],
          status: row.PromotionStatus,
        });
      }
    }
    return acc;
  }, {});

  const customerList = Object.values(grouped);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-500">Loading report...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Customer Promotion Report</h1>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800"
        >
          Print Report
        </button>
      </div>
      <p className="text-gray-600 mb-6">
        Shows all customers and the promotions applicable to vehicles matching their interests.
      </p>

      {customerList.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-8 text-center text-gray-400">
          No data available. Add customers, vehicles, and promotions first.
        </div>
      ) : customerList.map(({ customer, vehicles }) => (
        <div key={customer.id} className="bg-white rounded-xl shadow-md mb-6 overflow-hidden">
          <div className="bg-blue-900 text-white p-4">
            <h2 className="text-lg font-bold">{customer.name}</h2>
            <p className="text-sm text-blue-200">{customer.email} {customer.phone ? `| ${customer.phone}` : ''}</p>
            <p className="text-sm text-blue-200">Interested in: {customer.interest}</p>
          </div>

          {vehicles.length === 0 ? (
            <div className="p-4 text-gray-500 italic">No matching vehicles found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-3">Vehicle</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Promotion</th>
                    <th className="p-3">Discount</th>
                    <th className="p-3">Valid Until</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vehicles.map((v) =>
                    v.promotions.length > 0 ? (
                      v.promotions.map((promo, idx) => (
                        <tr key={`${v.id}-${promo.id}`} className="hover:bg-gray-50">
                          {idx === 0 && (
                            <td className="p-3 font-medium" rowSpan={v.promotions.length}>
                              {v.name}
                            </td>
                          )}
                          {idx === 0 && (
                            <td className="p-3 text-gray-600" rowSpan={v.promotions.length}>
                              RWF {parseFloat(v.price).toLocaleString()}
                            </td>
                          )}
                          <td className="p-3">{promo.title}</td>
                          <td className="p-3 text-green-700 font-medium">{parseFloat(promo.discount).toFixed(1)}% OFF</td>
                          <td className="p-3 text-gray-600">{promo.end}</td>
                        </tr>
                      ))
                    ) : (
                      <tr key={v.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{v.name}</td>
                        <td className="p-3 text-gray-600">RWF {parseFloat(v.price).toLocaleString()}</td>
                        <td className="p-3 text-gray-400 italic" colSpan="3">No promotions linked</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Report;
