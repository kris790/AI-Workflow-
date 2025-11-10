import React from 'react';
import { AIInsight } from '../types';
import { LightBulbIcon, LoadingSpinner } from './icons';

interface AIInsightsProps {
    insight: AIInsight;
}

const AIInsights: React.FC<AIInsightsProps> = ({ insight }) => {
    return (
        <div className="bg-primary/5 border-l-4 border-primary/50 text-primary-dark p-4 rounded-r-lg my-6">
            <div className="flex">
                <div className="flex-shrink-0">
                    <LightBulbIcon className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div className="ml-3">
                    <h3 className="text-lg font-bold text-primary">AI-Powered Insight</h3>
                    <div className="mt-2 text-sm text-on-surface">
                        {insight.isLoading && (
                            <div className="flex items-center">
                                <LoadingSpinner className="w-5 h-5 mr-2" />
                                <span>Analyzing workflow results...</span>
                            </div>
                        )}
                        {insight.error && (
                            <p className="text-red-700">Could not generate insights: {insight.error}</p>
                        )}
                        {insight.suggestion && (
                            <p>{insight.suggestion}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIInsights;
