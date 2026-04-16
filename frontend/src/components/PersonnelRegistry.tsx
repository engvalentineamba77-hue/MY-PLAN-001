import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTalents } from '../hooks/useApi';
import Card, { CardBody, CardFooter } from './premium/Card';
import Button from './premium/Button';
import { cn } from '../utils/cn';

const PersonnelRegistry: React.FC = () => {
  const navigate = useNavigate();
  const { data: talentsData, loading, error, refetch } = useTalents();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i} variant="elevated">
            <CardBody>
              <div className="animate-pulse space-y-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card variant="elevated">
        <CardBody>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button variant="primary" onClick={refetch}>Retry</Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  const talents = talentsData?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-black">Personnel Registry</h2>
          <p className="text-gray-500 text-sm mt-1">{talents.length} talent{talents.length !== 1 ? 's' : ''} registered</p>
        </div>
        <Button variant="accent" onClick={() => navigate('/talents/add')}>
          <i className="fas fa-plus mr-2" />
          Add Talent
        </Button>
      </div>

      {talents.length === 0 ? (
        <Card variant="elevated">
          <CardBody>
            <p className="text-center text-gray-500 py-12">No talents registered yet.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {talents.map(talent => (
            <Card key={talent.id} variant="elevated" clickable onClick={() => navigate(`/talents/${talent.id}`)}>
              <CardBody>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                    <span className="text-black text-lg font-bold">
                      {talent.stage_name?.charAt(0)?.toUpperCase() || 'T'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-black">{talent.stage_name}</h3>
                    <p className="text-gray-500 text-sm capitalize">{talent.category?.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    talent.verified ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                  )}>
                    {talent.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              </CardBody>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full">View Profile</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PersonnelRegistry;
