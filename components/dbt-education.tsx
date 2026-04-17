'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface DBTScheme {
  id: string;
  schemeId: string;
  name: string;
  description: string;
  eligibility: string[];
  howToApply: string;
  benefits: string[];
  practicalExamples?: string[];
}

interface DBTEducationProps {
  language?: string;
  onSelectScheme?: (scheme: DBTScheme) => void;
}

const LANGUAGE_NAMES: Record<string, string> = {
  hi: 'हिंदी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  gu: 'ગુજરાતી',
  bn: 'বাংলা',
  kn: 'ಕನ್ನಡ'
};

export default function DBTEducation({
  language = 'hi',
  onSelectScheme
}: DBTEducationProps) {
  const [schemes, setSchemes] = useState<DBTScheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<DBTScheme | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSchemes = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/education/dbt?language=${language}`);

        if (!response.ok) {
          if (response.status === 404) {
            setSchemes([]);
            return;
          }
          throw new Error('Failed to fetch schemes');
        }

        const data = await response.json();
        setSchemes(data.schemes || []);
      } catch (err) {
        console.error('[v0] DBT fetch error:', err);
        setError(
          err instanceof Error ? err.message : 'Failed to load schemes'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSchemes();
  }, [language]);

  const handleSelectScheme = (scheme: DBTScheme) => {
    setSelectedScheme(scheme);
    onSelectScheme?.(scheme);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* Header */}
      <Card className="bg-primary/10 border-primary/20 p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Government Schemes</h1>
        <p className="text-muted-foreground text-lg">
          Learn about Direct Benefit Transfer (DBT) schemes and how to access them
        </p>
        <p className="text-sm mt-2">Language: {LANGUAGE_NAMES[language] || language}</p>
      </Card>

      {error && (
        <Card className="bg-destructive/10 border-destructive/20 p-4 mb-6">
          <p className="text-destructive">{error}</p>
        </Card>
      )}

      {loading ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Loading schemes...</p>
        </Card>
      ) : schemes.length === 0 ? (
        <Card className="p-8 text-center bg-accent/5">
          <p className="text-muted-foreground mb-4">
            No schemes available for this language yet.
          </p>
          <p className="text-sm text-muted-foreground">
            Please select another language or come back later.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {/* Schemes List */}
          {!selectedScheme ? (
            schemes.map((scheme) => (
              <Card
                key={scheme.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary"
                onClick={() => handleSelectScheme(scheme)}
              >
                <h3 className="text-xl font-semibold mb-2">{scheme.name}</h3>
                <p className="text-muted-foreground mb-4 line-clamp-2">
                  {scheme.description}
                </p>
                <Button variant="default" size="sm">
                  Learn More
                </Button>
              </Card>
            ))
          ) : (
            /* Detailed Scheme View */
            <div>
              <Button
                variant="ghost"
                onClick={() => setSelectedScheme(null)}
                className="mb-4"
              >
                ← Back to Schemes
              </Button>

              <Card className="p-6 bg-card border-2 border-primary">
                <h2 className="text-2xl font-bold mb-4">{selectedScheme.name}</h2>

                {/* Description */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">What is this scheme?</h3>
                  <p className="text-base leading-relaxed whitespace-pre-wrap">
                    {selectedScheme.description}
                  </p>
                </div>

                {/* Benefits */}
                {selectedScheme.benefits && selectedScheme.benefits.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">
                      💰 What you get
                    </h3>
                    <ul className="space-y-2">
                      {selectedScheme.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="text-primary font-bold">✓</span>
                          <span className="text-base">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Eligibility */}
                {selectedScheme.eligibility &&
                  selectedScheme.eligibility.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">
                        👤 Who can apply?
                      </h3>
                      <ul className="space-y-2">
                        {selectedScheme.eligibility.map((criterion, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span className="text-accent">•</span>
                            <span className="text-base">{criterion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {/* How to Apply */}
                <div className="mb-6 bg-accent/5 rounded-lg p-4 border border-accent/20">
                  <h3 className="text-lg font-semibold mb-3">
                    📋 How to apply
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-wrap">
                    {selectedScheme.howToApply}
                  </p>
                </div>

                {/* Practical Examples */}
                {selectedScheme.practicalExamples &&
                  selectedScheme.practicalExamples.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">
                        💡 Real examples
                      </h3>
                      <div className="space-y-3">
                        {selectedScheme.practicalExamples.map(
                          (example, idx) => (
                            <Card
                              key={idx}
                              className="p-3 bg-primary/5 border-primary/10"
                            >
                              <p className="text-base">{example}</p>
                            </Card>
                          )
                        )}
                      </div>
                    </div>
                  )}

                <Button
                  size="lg"
                  onClick={() => setSelectedScheme(null)}
                  className="mt-6 w-full"
                >
                  Back to Schemes
                </Button>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
