import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, TrendingUp, Lightbulb, AlertTriangle } from 'lucide-react';

interface InsightCardProps {
  insightType: 'optimization' | 'anomaly' | 'trend' | 'recommendation';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation?: string | null;
}

const severityConfig = {
  low: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Low' },
  medium: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Medium' },
  high: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'High' },
  critical: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Critical' },
};

const typeConfig = {
  optimization: { icon: TrendingUp, color: 'text-blue-600' },
  anomaly: { icon: AlertCircle, color: 'text-red-600' },
  trend: { icon: TrendingUp, color: 'text-purple-600' },
  recommendation: { icon: Lightbulb, color: 'text-yellow-600' },
};

export function InsightCard({ insightType, title, description, severity, recommendation }: InsightCardProps) {
  const Icon = typeConfig[insightType].icon;
  const iconColor = typeConfig[insightType].color;
  const severityStyle = severityConfig[severity];

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Icon className={`h-5 w-5 mt-0.5 ${iconColor}`} />
            <div className="flex-1">
              <CardTitle className="text-base">{title}</CardTitle>
              <Badge className={`mt-2 ${severityStyle.color} border`} variant="outline">
                {severityStyle.label}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-sm text-gray-700 mb-3">{description}</CardDescription>
        {recommendation && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-700 font-medium">{recommendation}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
